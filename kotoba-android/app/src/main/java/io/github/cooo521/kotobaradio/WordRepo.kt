package io.github.cooo521.kotobaradio

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.time.LocalDate

/** 言葉1つ分 */
data class Word(
    val n: Int,
    val kind: String,
    val word: String,
    val yomi: String,
    val meaning: String,
    val example: String,
    val exampleEn: String
)

/**
 * 言葉のデータと、聞いた記録（スマホの中に保存）をまとめて持つ。
 *
 * 1日分: 復習（期限が来た言葉）+ 新しい言葉5個。いつもは15語（復習10個 + 新しい言葉5個）。
 * 復習の期限: 初めて聞いた日から 1日後と7日後。2回目の復習を聞いたら卒業。
 * 何日か休んで復習がたまったときは、復習を先に入れて、新しい言葉を減らす（1日15語まで）。
 */
object WordRepo {
    const val WORDS_URL = "https://cooo521.github.io/scan/kotoba/words.json"
    private val OFFSETS = intArrayOf(1, 7)
    private const val NEW_PER_DAY = 5
    private const val MAX_PER_DAY = 15

    private var loaded = false
    private lateinit var prefs: SharedPreferences
    private lateinit var appDir: File

    @Volatile
    var words: List<Word> = emptyList()
        private set
    @Volatile
    private var byN: Map<Int, Word> = emptyMap()

    // 言葉の番号 -> [初めて聞いた日, 復習を聞いた回数, 卒業(1)/まだ(0)]
    private val progress = HashMap<Int, IntArray>()

    private var setDay: Long = -1
    private var todayIds: MutableList<Int> = mutableListOf()
    private val newIds = HashSet<Int>()
    private val heardToday = HashSet<Int>()

    var pos: Int = 0
        private set
    var rate: Float = 1.0f
        private set

    @Synchronized
    fun init(context: Context) {
        if (loaded) return
        val app = context.applicationContext
        prefs = app.getSharedPreferences("kotoba", Context.MODE_PRIVATE)
        appDir = app.filesDir
        loadWordsFromFile()
        loadProgress()
        loaded = true
    }

    fun today(): Long = LocalDate.now().toEpochDay()

    private fun wordsFile() = File(appDir, "words.json")

    private fun loadWordsFromFile() {
        val f = wordsFile()
        if (!f.exists()) return
        try {
            setWords(parseWords(f.readText()))
        } catch (e: Exception) {
            // 壊れていたら、次のダウンロードで直す
        }
    }

    private fun parseWords(text: String): List<Word> {
        val root = JSONObject(text)
        val arr = root.getJSONArray("words")
        val list = ArrayList<Word>(arr.length())
        for (i in 0 until arr.length()) {
            val o = arr.getJSONObject(i)
            list.add(
                Word(
                    n = o.getInt("n"),
                    kind = o.optString("kind"),
                    word = o.getString("word"),
                    yomi = o.getString("yomi"),
                    meaning = o.getString("meaning"),
                    example = o.getString("example"),
                    exampleEn = o.optString("exampleEn", "")
                )
            )
        }
        return list
    }

    /** ダウンロードした言葉のデータを保存する。正しく読めたときだけ置きかえる。 */
    @Synchronized
    fun saveDownloaded(text: String): Boolean {
        val list = try {
            parseWords(text)
        } catch (e: Exception) {
            return false
        }
        if (list.isEmpty()) return false
        wordsFile().writeText(text)
        setWords(list)
        return true
    }

    private fun setWords(list: List<Word>) {
        words = list
        byN = list.associateBy { it.n }
    }

    private fun loadProgress() {
        progress.clear()
        val s = prefs.getString("progress", null)
        if (s != null) {
            try {
                val o = JSONObject(s)
                val keys = o.keys()
                while (keys.hasNext()) {
                    val k = keys.next()
                    val a = o.getJSONArray(k)
                    progress[k.toInt()] = intArrayOf(a.getInt(0), a.getInt(1), a.getInt(2))
                }
            } catch (e: Exception) {
                progress.clear()
            }
        }
        setDay = prefs.getLong("setDay", -1)
        todayIds = parseIds(prefs.getString("setIds", ""))
        newIds.clear()
        newIds.addAll(parseIds(prefs.getString("newIds", "")))
        heardToday.clear()
        heardToday.addAll(parseIds(prefs.getString("heard", "")))
        pos = prefs.getInt("pos", 0)
        rate = prefs.getFloat("rate", 1.0f)
    }

    private fun parseIds(s: String?): MutableList<Int> {
        if (s.isNullOrEmpty()) return mutableListOf()
        return s.split(",").mapNotNull { it.trim().toIntOrNull() }.toMutableList()
    }

    private fun save() {
        val o = JSONObject()
        for ((k, v) in progress) {
            o.put(k.toString(), JSONArray().put(v[0]).put(v[1]).put(v[2]))
        }
        prefs.edit()
            .putString("progress", o.toString())
            .putLong("setDay", setDay)
            .putString("setIds", todayIds.joinToString(","))
            .putString("newIds", newIds.joinToString(","))
            .putString("heard", heardToday.joinToString(","))
            .putInt("pos", pos)
            .putFloat("rate", rate)
            .apply()
    }

    /** 今日の言葉（日付が変わっていたら作り直す） */
    @Synchronized
    fun ensureToday(): List<Word> {
        val t = today()
        if (byN.isEmpty()) return emptyList()
        if (setDay != t || todayIds.none { byN.containsKey(it) }) {
            buildSet(t)
        }
        return todayWords()
    }

    @Synchronized
    fun todayWords(): List<Word> = todayIds.mapNotNull { byN[it] }

    private fun dueDay(p: IntArray): Int = p[0] + OFFSETS[p[1].coerceIn(0, OFFSETS.size - 1)]

    private fun buildSet(t: Long) {
        val ti = t.toInt()
        val due = progress.entries
            .filter { it.value[2] == 0 && it.value[1] < OFFSETS.size && byN.containsKey(it.key) && dueDay(it.value) <= ti }
            .sortedWith(compareBy<Map.Entry<Int, IntArray>>({ dueDay(it.value) }, { it.key }))
            .take(MAX_PER_DAY)
            .map { it.key }
        val newCount = minOf(NEW_PER_DAY, MAX_PER_DAY - due.size)
        val fresh = words.asSequence()
            .filter { !progress.containsKey(it.n) }
            .take(newCount)
            .map { it.n }
            .toList()
        todayIds = (due + fresh).toMutableList()
        newIds.clear()
        newIds.addAll(fresh)
        heardToday.clear()
        setDay = t
        pos = 0
        save()
    }

    fun isNew(n: Int): Boolean = newIds.contains(n)

    /** 1語を最後まで聞いた（1日1回だけ数える） */
    @Synchronized
    fun markHeard(n: Int) {
        if (!heardToday.add(n)) return
        val ti = today().toInt()
        val p = progress[n]
        if (p == null) {
            progress[n] = intArrayOf(ti, 0, 0)
        } else if (p[2] == 0 && !newIds.contains(n)) {
            p[1] += 1
            if (p[1] >= OFFSETS.size) p[2] = 1
        }
        save()
    }

    /** 「もう知ってる」: すぐ卒業。新しい言葉だったら、次の新しい言葉を1つ足す */
    @Synchronized
    fun markKnown(n: Int) {
        val ti = today().toInt()
        progress[n] = intArrayOf(progress[n]?.get(0) ?: ti, OFFSETS.size, 1)
        heardToday.add(n)
        val idx = todayIds.indexOf(n)
        if (idx >= 0) {
            todayIds.removeAt(idx)
            if (newIds.remove(n)) {
                val next = words.firstOrNull { !progress.containsKey(it.n) && !todayIds.contains(it.n) }
                if (next != null) {
                    todayIds.add(next.n)
                    newIds.add(next.n)
                }
            }
            if (pos > idx) pos -= 1
            if (pos >= todayIds.size) pos = 0
        }
        save()
    }

    @Synchronized
    fun savePos(p: Int) {
        pos = p
        save()
    }

    @Synchronized
    fun saveRate(r: Float) {
        rate = r
        save()
    }

    @Synchronized
    fun graduatedCount(): Int = progress.count { it.value[2] == 1 && byN.containsKey(it.key) }

    @Synchronized
    fun startedCount(): Int = progress.count { byN.containsKey(it.key) }
}
