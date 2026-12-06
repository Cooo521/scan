package io.github.cooo521.kotobaradio

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.util.TypedValue
import android.view.WindowInsets
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import java.net.HttpURLConnection
import java.net.URL
import java.util.Locale

/** 画面。いま流れている言葉と、ボタン（再生・次へ・もう知ってる・速さ）を出す */
class MainActivity : Activity() {

    private lateinit var status: TextView
    private lateinit var tag: TextView
    private lateinit var wordView: TextView
    private lateinit var yomiView: TextView
    private lateinit var meaningView: TextView
    private lateinit var exampleView: TextView
    private lateinit var exampleEnView: TextView
    private lateinit var playBtn: Button
    private lateinit var nextBtn: Button
    private lateinit var knownBtn: Button
    private lateinit var speedBtn: Button
    private lateinit var footer: TextView
    private var dataNote = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WordRepo.init(this)
        buildUi()
        askNotificationPermission()
        if (WordRepo.words.isEmpty()) dataNote = "言葉のデータを読み込んでいます…"
        refresh()
        download()
    }

    override fun onResume() {
        super.onResume()
        RadioService.listener = { runOnUiThread { refresh() } }
        refresh()
    }

    override fun onPause() {
        RadioService.listener = null
        super.onPause()
    }

    // ---- 操作 ----

    private fun onPlayPressed() {
        if (RadioService.playing) {
            send(RadioService.ACTION_PAUSE)
            return
        }
        if (WordRepo.words.isEmpty()) {
            refresh()
            return
        }
        startForegroundService(Intent(this, RadioService::class.java).setAction(RadioService.ACTION_PLAY))
    }

    private fun send(action: String) {
        startService(Intent(this, RadioService::class.java).setAction(action))
    }

    private fun askNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 1)
        }
    }

    /** 言葉のデータを GitHub から取ってくる。取れなければ、前に保存したものを使う */
    private fun download() {
        Thread {
            var ok = false
            try {
                val url = URL(WordRepo.WORDS_URL + "?t=" + (System.currentTimeMillis() / 600000))
                val c = url.openConnection() as HttpURLConnection
                c.connectTimeout = 10000
                c.readTimeout = 15000
                c.useCaches = false
                if (c.responseCode == 200) {
                    val body = c.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
                    ok = WordRepo.saveDownloaded(body)
                }
                c.disconnect()
            } catch (e: Exception) {
                ok = false
            }
            runOnUiThread {
                dataNote = if (!ok && WordRepo.words.isEmpty()) {
                    "言葉のデータを読み込めませんでした。電波のある所で、アプリを開き直してください。"
                } else {
                    ""
                }
                refresh()
            }
        }.start()
    }

    // ---- 表示 ----

    private fun refresh() {
        playBtn.text = if (RadioService.playing) "⏸ 一時停止" else "▶ 再生"
        speedBtn.text = "速さ " + String.format(Locale.US, "%.1f", WordRepo.rate) + "倍"
        val total = WordRepo.words.size
        if (total == 0) {
            status.text = ""
            tag.text = ""
            wordView.text = "ことばラジオ"
            yomiView.text = ""
            meaningView.text = dataNote
            exampleView.text = ""
            exampleEnView.text = ""
            footer.text = ""
            setButtonsEnabled(false)
            return
        }
        val list = WordRepo.ensureToday()
        setButtonsEnabled(list.isNotEmpty())
        if (list.isEmpty()) {
            status.text = "今日の言葉"
            tag.text = ""
            wordView.text = "おつかれさまでした"
            yomiView.text = ""
            meaningView.text = "今日聞く言葉は、もうありません。"
            exampleView.text = ""
            exampleEnView.text = ""
        } else {
            val pos = WordRepo.pos.coerceIn(0, list.size - 1)
            val w = list[pos]
            status.text = "今日の${list.size}語　${pos + 1}語め"
            tag.text = if (WordRepo.isNew(w.n)) "新しい言葉" else "復習"
            wordView.text = w.word
            yomiView.text = if (w.yomi != w.word) w.yomi else ""
            meaningView.text = w.meaning
            exampleView.text = "例文：" + w.example
            exampleEnView.text = w.exampleEn
        }
        val sb = StringBuilder()
        RadioService.message?.let { sb.append(it).append("\n") }
        if (dataNote.isNotEmpty()) sb.append(dataNote).append("\n")
        sb.append("卒業した言葉：${WordRepo.graduatedCount()}語　聞いた言葉：${WordRepo.startedCount()}語　全部で${total}語")
        footer.text = sb.toString()
    }

    private fun setButtonsEnabled(on: Boolean) {
        playBtn.isEnabled = on
        nextBtn.isEnabled = on
        knownBtn.isEnabled = on
        val a = if (on) 1f else 0.5f
        playBtn.alpha = a
        nextBtn.alpha = a
        knownBtn.alpha = a
    }

    private fun buildUi() {
        val bg = Color.parseColor("#F6F4EF")
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(16), dp(20), dp(24))
        }
        val title = label("ことばラジオ", 24f, "#222222", true)
        status = label("", 14f, "#8A7A5C", false)

        val card = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(16), dp(18), dp(20))
            background = GradientDrawable().apply {
                setColor(Color.WHITE)
                cornerRadius = dp(14).toFloat()
            }
        }
        tag = label("", 13f, "#3D5A80", true)
        wordView = label("", 32f, "#222222", true)
        yomiView = label("", 16f, "#888888", false)
        meaningView = label("", 18f, "#333333", false)
        exampleView = label("", 17f, "#3D5A80", false)
        exampleEnView = label("", 16f, "#6B7A90", false)
        card.addView(tag)
        card.addView(wordView, lp(top = 4))
        card.addView(yomiView)
        card.addView(meaningView, lp(top = 14))
        card.addView(exampleView, lp(top = 10))
        card.addView(exampleEnView, lp(top = 6))

        playBtn = button("▶ 再生", "#3D5A80", Color.WHITE, 20f) { onPlayPressed() }
        nextBtn = button("次へ", "#E4E0D6", Color.parseColor("#222222"), 16f) { send(RadioService.ACTION_NEXT) }
        knownBtn = button("もう知ってる", "#E4E0D6", Color.parseColor("#222222"), 16f) { send(RadioService.ACTION_KNOWN) }
        speedBtn = button("速さ 1.0倍", "#E4E0D6", Color.parseColor("#222222"), 16f) { send(RadioService.ACTION_SPEED) }

        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        row.addView(nextBtn, weightLp(right = 6))
        row.addView(knownBtn, weightLp(left = 6))

        footer = label("", 13f, "#666666", false)

        root.addView(title)
        root.addView(status, lp(top = 2))
        root.addView(card, lp(top = 14))
        root.addView(playBtn, lp(top = 18, height = dp(64)))
        root.addView(row, lp(top = 10, height = dp(52)))
        root.addView(speedBtn, lp(top = 10, height = dp(52)))
        root.addView(footer, lp(top = 18))

        val scroll = ScrollView(this).apply {
            setBackgroundColor(bg)
            addView(root)
        }
        // 画面の上下（時計やナビゲーションの帯）に重ならないようにする
        scroll.setOnApplyWindowInsetsListener { v, insets ->
            var top: Int
            var bottom: Int
            if (Build.VERSION.SDK_INT >= 30) {
                val b = insets.getInsets(WindowInsets.Type.systemBars())
                top = b.top
                bottom = b.bottom
            } else {
                top = insets.systemWindowInsetTop
                bottom = insets.systemWindowInsetBottom
            }
            v.setPadding(0, top, 0, bottom)
            insets
        }
        setContentView(scroll)
    }

    private fun dp(v: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v.toFloat(), resources.displayMetrics).toInt()

    private fun label(s: String, size: Float, color: String, bold: Boolean): TextView {
        val tv = TextView(this)
        tv.text = s
        tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, size)
        tv.setTextColor(Color.parseColor(color))
        if (bold) tv.typeface = Typeface.DEFAULT_BOLD
        return tv
    }

    private fun button(s: String, bgColor: String, fg: Int, size: Float, onClick: () -> Unit): Button {
        val b = Button(this)
        b.text = s
        b.isAllCaps = false
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, size)
        b.setTextColor(fg)
        b.stateListAnimator = null
        b.background = GradientDrawable().apply {
            setColor(Color.parseColor(bgColor))
            cornerRadius = dp(12).toFloat()
        }
        b.setOnClickListener { onClick() }
        return b
    }

    private fun lp(top: Int = 0, height: Int = LinearLayout.LayoutParams.WRAP_CONTENT): LinearLayout.LayoutParams {
        val p = LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, height)
        p.topMargin = dp(top)
        return p
    }

    private fun weightLp(left: Int = 0, right: Int = 0): LinearLayout.LayoutParams {
        val p = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.MATCH_PARENT, 1f)
        p.leftMargin = dp(left)
        p.rightMargin = dp(right)
        return p
    }
}
