package io.github.cooo521.kotobaradio

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.ServiceInfo
import android.graphics.drawable.Icon
import android.media.AudioAttributes
import android.media.AudioFocusRequest
import android.media.AudioManager
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale

/**
 * 読み上げを担当する。音楽アプリと同じ「再生中」の形（フォアグラウンドサービス）で動くので、
 * 画面を消しても止まらない。ロック画面・通知・イヤホンのボタンからも操作できる。
 *
 * 1語の流れ: 読み → 読み（2回目）→ 意味 → 例文 → 6秒 → 例文の英語（英語の声・0.8倍）→ 1秒 → もう一度英語 → 3秒あけて次の言葉
 * 英語の声が使えないときは、例文のあと2秒あけて次の言葉へ進む
 */
class RadioService : Service(), TextToSpeech.OnInitListener {

    companion object {
        const val ACTION_PLAY = "io.github.cooo521.kotobaradio.PLAY"
        const val ACTION_PAUSE = "io.github.cooo521.kotobaradio.PAUSE"
        const val ACTION_NEXT = "io.github.cooo521.kotobaradio.NEXT"
        const val ACTION_KNOWN = "io.github.cooo521.kotobaradio.KNOWN"
        const val ACTION_SPEED = "io.github.cooo521.kotobaradio.SPEED"
        private const val CHANNEL_ID = "radio"
        private const val NOTIF_ID = 1
        // 英語を読む速さ（アプリの「速さ」ボタンに関係なく、いつもこの速さ）
        private const val ENGLISH_RATE = 0.8f

        /** 画面（MainActivity）が表示に使う */
        @Volatile
        var playing = false
            private set
        @Volatile
        var message: String? = null
            private set
        var listener: (() -> Unit)? = null
    }

    private var tts: TextToSpeech? = null
    private var ttsReady = false
    private var ttsEn: TextToSpeech? = null
    private var enReady = false
    private var pendingPlay = false
    private var session: MediaSession? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private var focusRequest: AudioFocusRequest? = null
    private val handler = Handler(Looper.getMainLooper())
    private var token = 0
    private var foreground = false
    private var notificationShown = false
    private var noisyRegistered = false

    private val attrs: AudioAttributes = AudioAttributes.Builder()
        .setUsage(AudioAttributes.USAGE_MEDIA)
        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
        .build()

    // イヤホンが外れたら止める
    private val noisyReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == AudioManager.ACTION_AUDIO_BECOMING_NOISY) pause()
        }
    }

    // 読み上げの終わりの合図が来なかったときの保険
    private val watchdog = Runnable { if (playing) advance() }

    private val progressListener = object : UtteranceProgressListener() {
        override fun onStart(utteranceId: String?) {}

        override fun onDone(utteranceId: String?) {
            if (utteranceId == null) return
            val t = utteranceId.substringBefore(":").toIntOrNull() ?: return
            if (utteranceId.endsWith(":end")) {
                handler.post { if (t == token && playing) wordFinished() }
            } else if (utteranceId.endsWith(":ja")) {
                handler.post { if (t == token && playing) speakEnglish(t) }
            }
        }

        @Deprecated("Deprecated in Java")
        override fun onError(utteranceId: String?) {
            onErrorCommon(utteranceId)
        }

        override fun onError(utteranceId: String?, errorCode: Int) {
            onErrorCommon(utteranceId)
        }

        private fun onErrorCommon(utteranceId: String?) {
            if (utteranceId == null) return
            val t = utteranceId.substringBefore(":").toIntOrNull() ?: return
            handler.postDelayed({ if (t == token && playing) wordFinished() }, 1000)
        }
    }

    override fun onCreate() {
        super.onCreate()
        WordRepo.init(this)
        createChannel()
        session = MediaSession(this, "kotoba").apply {
            setCallback(object : MediaSession.Callback() {
                override fun onPlay() {
                    play()
                }

                override fun onPause() {
                    pause()
                }

                override fun onSkipToNext() {
                    next()
                }
            })
            isActive = true
        }
        tts = TextToSpeech(this, this)
        ttsEn = TextToSpeech(this) { status -> onInitEn(status) }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        when (intent?.action) {
            ACTION_PLAY -> {
                goForeground()
                play()
            }
            ACTION_PAUSE -> pause()
            ACTION_NEXT -> next()
            ACTION_KNOWN -> known()
            ACTION_SPEED -> speed()
        }
        return START_NOT_STICKY
    }

    override fun onInit(status: Int) {
        val e = tts
        if (status != TextToSpeech.SUCCESS || e == null) {
            failStart("読み上げ機能を起動できませんでした")
            return
        }
        val r = e.setLanguage(Locale.JAPAN)
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
            failStart("日本語の読み上げ音声が見つかりませんでした")
            return
        }
        e.setAudioAttributes(attrs)
        e.setOnUtteranceProgressListener(progressListener)
        ttsReady = true
        if (pendingPlay) play()
    }

    /** 英語の声（例文の英語を読む） */
    private fun onInitEn(status: Int) {
        val e = ttsEn ?: return
        if (status != TextToSpeech.SUCCESS) {
            message = "英語の声が使えないため、英文は流しません"
            publish()
            return
        }
        val r = e.setLanguage(Locale.US)
        if (r == TextToSpeech.LANG_MISSING_DATA || r == TextToSpeech.LANG_NOT_SUPPORTED) {
            message = "英語の声が使えないため、英文は流しません"
            publish()
            return
        }
        e.setAudioAttributes(attrs)
        e.setOnUtteranceProgressListener(progressListener)
        enReady = true
    }

    private fun failStart(msg: String) {
        message = msg
        pendingPlay = false
        if (foreground) {
            stopForeground(Service.STOP_FOREGROUND_REMOVE)
            foreground = false
            notificationShown = false
        }
        publish()
    }

    // ---- 操作 ----

    private fun play() {
        if (playing) {
            publish()
            return
        }
        if (!ttsReady) {
            pendingPlay = true
            publish()
            return
        }
        pendingPlay = false
        val list = WordRepo.ensureToday()
        if (list.isEmpty()) {
            message = "今日聞く言葉がありません"
            if (foreground) {
                stopForeground(Service.STOP_FOREGROUND_REMOVE)
                foreground = false
                notificationShown = false
            }
            publish()
            return
        }
        if (WordRepo.pos !in list.indices) WordRepo.savePos(0)
        message = null
        playing = true
        if (!foreground) goForeground()
        requestFocus()
        acquireWake()
        registerNoisy()
        speakCurrent()
    }

    private fun pause() {
        pendingPlay = false
        if (!playing) {
            publish()
            return
        }
        playing = false
        token++
        tts?.stop()
        ttsEn?.stop()
        handler.removeCallbacks(watchdog)
        releaseWake()
        abandonFocus()
        unregisterNoisy()
        if (foreground) {
            // 通知は残す（ロック画面や通知から、また再生できるように）
            stopForeground(Service.STOP_FOREGROUND_DETACH)
            foreground = false
        }
        publish()
    }

    private fun next() {
        val size = WordRepo.ensureToday().size
        if (size == 0) {
            publish()
            return
        }
        WordRepo.savePos((WordRepo.pos + 1) % size)
        if (playing) speakCurrent() else publish()
    }

    private fun known() {
        val list = WordRepo.ensureToday()
        val cur = list.getOrNull(WordRepo.pos)
        if (cur == null) {
            publish()
            return
        }
        WordRepo.markKnown(cur.n)
        if (WordRepo.todayWords().isEmpty()) {
            if (playing) pause()
            message = "今日の言葉は、すべて卒業しました"
            publish()
            return
        }
        if (playing) speakCurrent() else publish()
    }

    private fun speed() {
        val r = WordRepo.rate
        val nextRate = when {
            r < 1.1f -> 1.2f
            r < 1.4f -> 1.5f
            else -> 1.0f
        }
        WordRepo.saveRate(nextRate)
        if (playing) speakCurrent() else publish()
    }

    // ---- 読み上げ ----

    private fun speakCurrent() {
        val list = WordRepo.todayWords()
        if (list.isEmpty()) {
            pause()
            return
        }
        if (WordRepo.pos !in list.indices) WordRepo.savePos(0)
        val w = list[WordRepo.pos]
        val e = tts ?: return
        val t = ++token
        val p = "$t:${WordRepo.pos}:"
        val withEnglish = enReady && w.exampleEn.isNotEmpty()
        ttsEn?.stop()
        e.setSpeechRate(WordRepo.rate)
        e.speak(w.yomi + "。", TextToSpeech.QUEUE_FLUSH, null, p + "a")
        e.playSilentUtterance(500, TextToSpeech.QUEUE_ADD, p + "b")
        e.speak(w.yomi + "。", TextToSpeech.QUEUE_ADD, null, p + "c")
        e.playSilentUtterance(800, TextToSpeech.QUEUE_ADD, p + "d")
        e.speak(w.meaning, TextToSpeech.QUEUE_ADD, null, p + "e")
        e.playSilentUtterance(600, TextToSpeech.QUEUE_ADD, p + "f")
        e.speak("例文。" + exampleForSpeech(w), TextToSpeech.QUEUE_ADD, null, p + "g")
        if (withEnglish) {
            // 6秒、英語を考える時間。終わったら英語の声で英文を読む（speakEnglish）
            e.playSilentUtterance(6000, TextToSpeech.QUEUE_ADD, p + "ja")
        } else {
            e.playSilentUtterance(2000, TextToSpeech.QUEUE_ADD, p + "end")
        }
        handler.removeCallbacks(watchdog)
        handler.postDelayed(watchdog, if (withEnglish) 120000L else (60000 / WordRepo.rate).toLong())
        publish()
    }

    /** 例文の英語を英語の声で2回読み（いつも0.8倍）、3秒あけて次の言葉へ */
    private fun speakEnglish(t: Int) {
        val w = WordRepo.todayWords().getOrNull(WordRepo.pos)
        val en = ttsEn
        if (w == null || en == null || !enReady || w.exampleEn.isEmpty()) {
            wordFinished()
            return
        }
        val p = "$t:${WordRepo.pos}:"
        en.setSpeechRate(ENGLISH_RATE)
        en.speak(w.exampleEn, TextToSpeech.QUEUE_FLUSH, null, p + "h")
        en.playSilentUtterance(1000, TextToSpeech.QUEUE_ADD, p + "i")
        en.speak(w.exampleEn, TextToSpeech.QUEUE_ADD, null, p + "j")
        en.playSilentUtterance(3000, TextToSpeech.QUEUE_ADD, p + "end")
    }

    /** 例文の中の言葉を読みに置きかえて、読み間違いを防ぐ（画面の表示はそのまま） */
    private fun exampleForSpeech(w: Word): String {
        if (w.word == w.yomi || w.word.isEmpty()) return w.example
        return w.example.replace(w.word, w.yomi)
    }

    private fun wordFinished() {
        val cur = WordRepo.todayWords().getOrNull(WordRepo.pos)
        if (cur != null) WordRepo.markHeard(cur.n)
        advance()
    }

    private fun advance() {
        val size = WordRepo.todayWords().size
        if (size == 0) {
            pause()
            return
        }
        WordRepo.savePos((WordRepo.pos + 1) % size)
        speakCurrent()
    }

    // ---- 再生中の形・通知・ロック画面 ----

    private fun goForeground() {
        val n = buildNotification()
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK)
            } else {
                startForeground(NOTIF_ID, n)
            }
            foreground = true
        } catch (e: Exception) {
            // 再生中の形にできなくても、読み上げは続ける
            notifyManager().notify(NOTIF_ID, n)
        }
        notificationShown = true
    }

    private fun publish() {
        val w = WordRepo.todayWords().getOrNull(WordRepo.pos)
        session?.setMetadata(
            MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, w?.word ?: "ことばラジオ")
                .putString(MediaMetadata.METADATA_KEY_ARTIST, w?.meaning ?: "")
                .putString(MediaMetadata.METADATA_KEY_ALBUM, "ことばラジオ")
                .build()
        )
        session?.setPlaybackState(
            PlaybackState.Builder()
                .setActions(
                    PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or
                        PlaybackState.ACTION_PLAY_PAUSE or PlaybackState.ACTION_SKIP_TO_NEXT
                )
                .setState(
                    if (playing) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED,
                    PlaybackState.PLAYBACK_POSITION_UNKNOWN,
                    if (playing) 1f else 0f
                )
                .build()
        )
        if (notificationShown) notifyManager().notify(NOTIF_ID, buildNotification())
        listener?.invoke()
    }

    private fun buildNotification(): Notification {
        val w = WordRepo.todayWords().getOrNull(WordRepo.pos)
        val flags = PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        val open = PendingIntent.getActivity(
            this, 0,
            Intent(this, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            flags
        )
        val toggle = if (playing) {
            Notification.Action.Builder(
                Icon.createWithResource(this, R.drawable.ic_pause), "一時停止", servicePI(ACTION_PAUSE, 1)
            ).build()
        } else {
            val playPI = PendingIntent.getForegroundService(
                this, 2, Intent(this, RadioService::class.java).setAction(ACTION_PLAY), flags
            )
            Notification.Action.Builder(Icon.createWithResource(this, R.drawable.ic_play), "再生", playPI).build()
        }
        val nextAction = Notification.Action.Builder(
            Icon.createWithResource(this, R.drawable.ic_next), "次へ", servicePI(ACTION_NEXT, 3)
        ).build()
        val b = Notification.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_radio)
            .setContentTitle(w?.word ?: "ことばラジオ")
            .setContentText(w?.meaning ?: "")
            .setContentIntent(open)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOnlyAlertOnce(true)
            .setShowWhen(false)
            .addAction(toggle)
            .addAction(nextAction)
        val s = session
        if (s != null) {
            b.setStyle(Notification.MediaStyle().setMediaSession(s.sessionToken).setShowActionsInCompactView(0, 1))
        }
        return b.build()
    }

    private fun servicePI(action: String, code: Int): PendingIntent =
        PendingIntent.getService(
            this, code, Intent(this, RadioService::class.java).setAction(action),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

    private fun createChannel() {
        val ch = NotificationChannel(CHANNEL_ID, "再生中", NotificationManager.IMPORTANCE_LOW)
        ch.setShowBadge(false)
        notifyManager().createNotificationChannel(ch)
    }

    private fun notifyManager(): NotificationManager = getSystemService(NotificationManager::class.java)!!

    private fun audio(): AudioManager = getSystemService(AudioManager::class.java)!!

    // ---- 音の優先権・スリープ防止・イヤホン ----

    private fun requestFocus() {
        abandonFocus()
        val req = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
            .setAudioAttributes(attrs)
            .setOnAudioFocusChangeListener { change ->
                if (change == AudioManager.AUDIOFOCUS_LOSS || change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
                    handler.post { pause() }
                }
            }
            .build()
        focusRequest = req
        audio().requestAudioFocus(req)
    }

    private fun abandonFocus() {
        val req = focusRequest ?: return
        audio().abandonAudioFocusRequest(req)
        focusRequest = null
    }

    private fun acquireWake() {
        val wl = wakeLock ?: getSystemService(PowerManager::class.java)!!
            .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "kotoba:radio")
            .also {
                it.setReferenceCounted(false)
                wakeLock = it
            }
        wl.acquire(3 * 60 * 60 * 1000L)
    }

    private fun releaseWake() {
        val wl = wakeLock ?: return
        if (wl.isHeld) wl.release()
    }

    private fun registerNoisy() {
        if (noisyRegistered) return
        val f = IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(noisyReceiver, f, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(noisyReceiver, f)
        }
        noisyRegistered = true
    }

    private fun unregisterNoisy() {
        if (!noisyRegistered) return
        try {
            unregisterReceiver(noisyReceiver)
        } catch (e: Exception) {
        }
        noisyRegistered = false
    }

    override fun onDestroy() {
        playing = false
        token++
        handler.removeCallbacksAndMessages(null)
        tts?.stop()
        tts?.shutdown()
        tts = null
        ttsEn?.stop()
        ttsEn?.shutdown()
        ttsEn = null
        releaseWake()
        abandonFocus()
        unregisterNoisy()
        session?.release()
        session = null
        stopForeground(Service.STOP_FOREGROUND_REMOVE)
        notifyManager().cancel(NOTIF_ID)
        listener?.invoke()
        super.onDestroy()
    }
}
