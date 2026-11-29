#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
dewarp_scan.py — スキャンしたプリントや本のページの歪みを自動で直す
  （傾き・台形・ゆるい曲がり・本の綴じ目の丸まり・綴じ目の影・写りこんだ指）

使い方:
  python dewarp_scan.py 入力.pdf              → 入力_補正.pdf を同じ場所に作る
  python dewarp_scan.py 入力.pdf 出力.pdf
  python dewarp_scan.py 写真.jpg              → 写真_補正.jpg（見開きなら 写真_補正_1.jpg, _2.jpg）
  --debug を付けると、見つけた手がかりの線を描いた確認用画像も作る

必要な部品: numpy, opencv-python, pypdf, img2pdf
  （PDFの中に画像が入っていないときだけ pdf2image と poppler も使う）

しくみ:
  1. 黒〜灰色のインクだけを取り出す（赤ペンなど色つきの書き込みは無視）
  2. 手がかりを集める
       横の手がかり … 罫線・枠線（点線も）と、横書きの文字の行
       縦の手がかり … 表や枠の縦線、縦書きの文字の列、行の左はしのそろい
  3. 縁取り：写したいページだけを残す（写りこんだ下の紙・机・となりのページを落とす）
       ・区切りを探す … 写真のふちまで続く暗い所（机・綴じ目）と、本当の紙のふち
         （紙が重なった所の影や段差。少し斜め・少し曲がっていても上から下まで追いかける）
       ・文字がいちばん多い所が写したいページ。区切りのむこうは別の紙なので切り落とし、
         ふちが斜めなら、ふちにそって外を紙の白でぬる
       ・印刷の線（枠・罫線）では切らない。写真のはしで切れていない文字や図は同じページとして残す
       ・左右 → 上下 → もう一度左右の順に決める。切ったら、残ったページで 2 からやり直す
  4. 手がかりがまっすぐ水平・垂直になる、なめらかな変形を最小二乗で求める
       ・ページ全体は 6次の多項式。左右のはし（綴じ目）には急な丸まり用の形を足す
       ・縦の手がかりのない場所は「その場所では少し回っているだけ」とみなして補う
  5. 日本語の文字はどれも同じ幅なので、行にそって文字の間隔を測り、
     縮んだり広がったりしている所を横に伸び縮みさせてそろえる
  6. その変形で画像を引き伸ばす（中身がはみ出すときだけ少し縮める）
  7. ページのはしの影（綴じ目の影など）を紙の白にそろえる
  ※ ページのふちから入りこんだ指（肌色のかたまり）は、最初に紙の白でぬって消す
  ※ 横長の写真で見開き（2ページ）とわかったら、綴じ目で左右に分けて1ページずつ直す
  ※ 変形が大きすぎる・おかしいと判断したページは、何もせずそのまま残す
"""
import os
import sys
import time
import warnings

import numpy as np
import cv2

DEG = 6           # ページ全体の変形をあらわす多項式の次数
EDGE = 0.15       # 綴じ目の丸まり用の形が効く幅（ページ幅の半分に対する割合）
SMOOTH = 0.005    # なめらかさの強さ
MAX_SIDE = 2800   # これより大きい画像は、手がかり探しのときだけ縮める（速さのため）
JPEG_Q = 92       # 保存する画質

warnings.simplefilter("ignore")


# ------------------------------------------------------------------ 小さな道具
def _rect(w, h):
    return cv2.getStructuringElement(cv2.MORPH_RECT, (max(1, int(round(w))), max(1, int(round(h)))))


def ink_mask(img):
    """黒〜灰色のインクを 255、背景と色つきインクを 0 にした画像"""
    mx = img.max(axis=2)
    mn = img.min(axis=2)
    t, _ = cv2.threshold(mx, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    t = float(np.clip(t, 90, 170))
    m = (mx < t) & ((mx.astype(np.int16) - mn) < 60)
    return m.astype(np.uint8) * 255


def _extent_centre(sub, axis):
    """sub: bool の2次元。axis=0 なら列ごと、axis=1 なら行ごとの（中心, 太さ, 何かあるか）"""
    n = sub.shape[axis]
    has = sub.any(axis=axis)
    first = np.argmax(sub, axis=axis)
    last = n - 1 - np.argmax(np.flip(sub, axis=axis), axis=axis)
    return (first + last) / 2.0, (last - first + 1), has


def robust_polyfit(t, v, deg, c, w=None, iters=6):
    """外れ値に強い多項式あてはめ（Tukey 重み）。戻り値: 係数, 残差, 重み"""
    t = np.asarray(t, float)
    v = np.asarray(v, float)
    w0 = np.ones_like(t) if w is None else np.asarray(w, float)
    ww = w0.copy()
    p = None
    for _ in range(iters):
        if np.count_nonzero(ww) <= deg + 2:
            return None, None, None
        p = np.polyfit(t, v, deg, w=np.sqrt(ww))
        u = (v - np.polyval(p, t)) / c
        ww = w0 * np.where(np.abs(u) < 1.0, (1.0 - u * u) ** 2, 0.0)
    return p, v - np.polyval(p, t), ww


# ------------------------------------------------------------------ 手がかり探し（罫線）
def find_ruled(mask, W, H):
    """罫線・枠線（点線を含む）。戻り値: 横線, 縦線, 横線画像, 縦線画像"""
    m = cv2.dilate(mask, _rect(1, 3))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, _rect(max(5, W // 200), 1))      # 点線をつなぐ
    hm = cv2.morphologyEx(m, cv2.MORPH_OPEN, _rect(max(40, W // 20), 1))       # 長い横の線だけ残す
    m = cv2.dilate(mask, _rect(3, 1))
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, _rect(1, max(5, H // 280)))
    vm = cv2.morphologyEx(m, cv2.MORPH_OPEN, _rect(1, max(40, H // 28)))
    return _segments(hm, True, W, H), _segments(vm, False, W, H), hm, vm


def _segments(lm, horizontal, W, H):
    n, lab, st, _ = cv2.connectedComponentsWithStats(lm, connectivity=8)
    span = W if horizontal else H
    lim = H if horizontal else W
    min_len = span / 10.0 if horizontal else max(H / 25.0, 60.0)
    out = []
    for i in range(1, n):
        x, y, w, h, _ = st[i]
        length = w if horizontal else h
        if length < min_len:
            continue
        sub = lab[y:y + h, x:x + w] == i
        if horizontal:
            c, th, has = _extent_centre(sub, 0)
            t, c = np.arange(w) + x, c + y
        else:
            c, th, has = _extent_centre(sub, 1)
            t, c = np.arange(h) + y, c + x
        ok = has & (th <= 9)                  # 他の線とくっついている所は使わない
        if ok.sum() < 0.5 * min_len:
            continue
        t, c = t[ok].astype(float), c[ok].astype(float)
        mid = float(np.median(c))
        if not (0.03 * lim < mid < 0.97 * lim):     # 紙のふちや影は使わない
            continue
        # 20px ごとの中央値（曲がった線もそのままの形で使う）
        b = ((t - t.min()) // 20).astype(int)
        cnt = np.bincount(b)
        keep = np.nonzero(cnt >= 5)[0]
        if len(keep) < 3:
            continue
        ts = np.array([np.median(t[b == k]) for k in keep])
        cs = np.array([np.median(c[b == k]) for k in keep])
        p, r, ww = robust_polyfit(ts, cs, 3 if len(ts) > 8 else 1, c=4.0)   # とびはなれた点だけ除く
        if p is None:
            continue
        inl = ww > 0
        if inl.mean() < 0.7:
            continue
        ts, cs = ts[inl], cs[inl]
        lin = np.polyfit(ts, cs, 1)
        if abs(lin[0]) > np.tan(np.radians(6)):
            continue
        d = dict(t0=ts.min(), t1=ts.max(), lin=lin, w=2.0, kind="rule")
        d.update(dict(x=ts, y=cs) if horizontal else dict(x=cs, y=ts))
        out.append(d)
    return out


def merge_fragments(lines, span, tol=4.0):
    """途切れて見つかった同じ線（点線など）に同じ番号をつける"""
    par = list(range(len(lines)))

    def f(a):
        while par[a] != a:
            par[a] = par[par[a]]
            a = par[a]
        return a

    for i in range(len(lines)):
        for j in range(i + 1, len(lines)):
            A, B = lines[i], lines[j]
            lo, hi = max(A["t0"], B["t0"]), min(A["t1"], B["t1"])
            if lo - hi > span / 4:
                continue
            tm = (lo + hi) / 2.0
            if abs(np.polyval(A["lin"], tm) - np.polyval(B["lin"], tm)) < tol:
                par[f(i)] = f(j)
    for i, l in enumerate(lines):
        l["gid"] = f(i)


# ------------------------------------------------------------------ 手がかり探し（文字）
def _text_runs(sm, t, horizontal, hc, W, H):
    """ぬりつぶした文字のかたまりから、行（横書き）または列（縦書き）の中心線を求める"""
    n, lab, st, _ = cv2.connectedComponentsWithStats(sm, connectivity=8)
    span = W if horizontal else H
    feats, starts = [], []
    for i in range(1, n):
        x, y, w, h, _ = st[i]
        if (w if horizontal else h) < 1.5 * hc:
            continue
        reg = lab[y:y + h, x:x + w] == i
        ink = reg & (t[y:y + h, x:x + w] > 0)
        if not horizontal:                      # 縦書きは向きを入れかえて同じように扱う
            reg, ink, x, y, w, h = reg.T, ink.T, y, x, h, w
        ext = reg.sum(axis=0)
        thick = float(np.median(ext[ext > 0]))
        if not (0.5 * hc <= thick <= 2.2 * hc):
            continue
        cnt = ink.sum(axis=0)
        ok = cnt > 0
        if ok.sum() < 0.3 * w:
            continue
        cen = (ink * np.arange(h, dtype=float)[:, None]).sum(axis=0)[ok] / cnt[ok] + y
        tt = (np.arange(w) + x)[ok].astype(float)
        if horizontal:                          # 行の左はし（左そろえの手がかり）
            m0 = tt < tt.min() + 2 * hc
            starts.append((tt.min(), float(np.average(cen[m0], weights=cnt[ok][m0]))))
        if w < max(6 * hc, span / 10):
            continue
        deg = 3 if w > span / 2 else (2 if w > span / 4 else 1)
        p, r, ww = robust_polyfit(tt, cen, deg, c=0.6 * hc, w=cnt[ok])
        if p is None:
            continue
        inl = ww > 0
        if inl.mean() < 0.6:
            continue
        rms = float(np.sqrt(np.average(r[inl] ** 2, weights=ww[inl])))
        lin = np.polyfit(tt[inl], cen[inl], 1)
        if rms > 0.3 * hc or abs(lin[0]) > np.tan(np.radians(8)):
            continue                            # 手書きなど、まっすぐでない行
        ts = np.arange(tt[inl].min(), tt[inl].max() + 1, 20.0)
        cs = np.polyval(p, ts)
        d = dict(x=ts, y=cs) if horizontal else dict(x=cs, y=ts)
        d.update(w=1.0, kind="text")
        feats.append(d)
    return feats, starts


def align_groups(starts, vl, hc, H):
    """行の左はし（と枠の縦線）が上下でそろっている所をつなげて、同じ x にそろえる手がかりにする。
    紙の歪みで少しずつずれるのは許す（上下の距離 1000px につき 8px まで）"""
    items = [(x, y, None) for x, y in starts]
    for k, l in enumerate(vl):
        items.append((float(np.median(l["x"])), float(np.median(l["y"])), k))
    par = list(range(len(items)))

    def f(a):
        while par[a] != a:
            par[a] = par[par[a]]
            a = par[a]
        return a

    for i in range(len(items)):
        xi, yi, ki = items[i]
        for j in range(i + 1, len(items)):
            xj, yj, kj = items[j]
            dy = abs(yi - yj)
            if dy > 0.4 * H or abs(xi - xj) > 0.25 * hc + 0.008 * dy:
                continue
            if ki is not None and kj is not None:   # 同じ高さにある別々の縦線はつながない
                a, b = vl[ki], vl[kj]
                if not (a["y"].max() < b["y"].min() or b["y"].max() < a["y"].min()):
                    continue
            par[f(i)] = f(j)
    groups = {}
    for i in range(len(items)):
        groups.setdefault(f(i), []).append(i)
    feats = []
    for g, mem in groups.items():
        pts = [items[i] for i in mem if items[i][2] is None]
        rules = [items[i][2] for i in mem if items[i][2] is not None]
        ys = [items[i][1] for i in mem]
        if len(pts) + 2 * len(rules) < 4 or max(ys) - min(ys) < 4 * hc or not pts:
            continue
        gid = 300000 + g
        feats.append(dict(x=np.array([p[0] for p in pts]), y=np.array([p[1] for p in pts]),
                          w=1.0, kind="align", gid=gid))
        old = {vl[k]["gid"] for k in rules}
        for l in vl:                                # 枠の縦線も同じ x にそろえる
            if l["gid"] in old:
                l["gid"] = gid
    return feats


def find_text(mask, hm, vm, W, H):
    """印刷された文字の行（横書き）・列（縦書き）。戻り値: 横, 縦, 行の左はし, 縦書きの場所, 文字の高さ"""
    grid = cv2.bitwise_or(hm, vm)
    t = cv2.bitwise_and(mask, cv2.bitwise_not(cv2.dilate(grid, _rect(7, 7))))
    # 表・枠の中は手書きの答えが多いので使わない（ページ全体を囲む枠は除く）
    n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(grid, _rect(15, 15)), connectivity=8)
    for i in range(1, n):
        x, y, w, h, _ = st[i]
        if w > W / 5 and H / 40 < h < H * 0.3:
            t[y:y + h, x:x + w] = 0
    # 文字の高さの目安
    n, lab, st, _ = cv2.connectedComponentsWithStats(t, connectivity=8)
    hs, ws = st[1:, 3], st[1:, 2]
    sel = (hs >= 6) & (hs <= H / 20) & (ws <= H / 20)
    hc = float(np.percentile(hs[sel], 75)) if sel.sum() > 30 else H / 90.0
    hc = max(hc, 8.0)
    k = 1.6 * hc
    # 縦書きの列の候補 → 3列以上並び、行のすき間より列のすき間が多い所だけ「縦書きの場所」とする
    cand, _ = _text_runs(cv2.morphologyEx(t, cv2.MORPH_CLOSE, _rect(1, k)), t, False, hc, W, H)
    tate = np.zeros_like(t)
    vt = []
    if len(cand) >= 3:
        cols = np.zeros_like(t)
        for f in cand:
            cv2.rectangle(cols, (int(f["x"].min() - hc), int(f["y"].min())),
                          (int(f["x"].max() + hc), int(f["y"].max())), 255, -1)
        n, lab, st, _ = cv2.connectedComponentsWithStats(cols, connectivity=8)
        for i in range(1, n):
            mem = [f for f in cand
                   if lab[int(np.median(f["y"])), int(np.clip(np.median(f["x"]), 0, W - 1))] == i]
            if len(mem) < 3:
                continue
            x, y, w, h, _ = st[i]
            sub = t[y:y + h, x:x + w] > 0
            empty_rows = (sub.mean(axis=1) < 0.02).mean()
            empty_cols = (sub.mean(axis=0) < 0.02).mean()
            if empty_cols > empty_rows:
                tate[lab == i] = 255
                vt += mem
        tate = cv2.dilate(tate, _rect(hc, hc))
    t2 = cv2.bitwise_and(t, cv2.bitwise_not(tate))
    ht, starts = _text_runs(cv2.morphologyEx(t2, cv2.MORPH_CLOSE, _rect(k, 1)), t2, True, hc, W, H)
    return ht, vt, starts, tate, hc


# ------------------------------------------------------------------ 変形のモデル
class Field:
    """元の画像の点 (x, y) を (x + du, y + dv) へ動かすと、まっすぐになる"""

    def __init__(self, W, H):
        self.cx, self.cy, self.sx, self.sy = W / 2.0, H / 2.0, W / 2.0, H / 2.0
        # 縦のずれ dv は x を含む項だけ、横のずれ du は y を含む項だけ
        # （= 中央の縦の列は上下に、中央の横の行は左右に動かさない、という基準）
        # "L" "R" は左右のはし（綴じ目）だけに効く急な丸まり用の形
        self.tv = [("p", p, q) for p in range(1, DEG + 1) for q in range(0, DEG + 1 - p)] + \
                  [(s, 0, q) for s in "LR" for q in range(0, 3)]
        self.tu = [("p", p, q) for q in range(1, DEG + 1) for p in range(0, DEG + 1 - q)]
        self.a = np.zeros(len(self.tv))
        self.b = np.zeros(len(self.tu))
        self.scale = 1.0    # 縮小した画像で求めたときの倍率

    def cols(self, terms, x, y, kind="v"):
        """kind: v=値, dx・dy=1階微分（ピクセル）, xx・yy・xy=2階微分（正規化した座標）"""
        xn = (np.asarray(x, float) - self.cx) / self.sx
        yn = (np.asarray(y, float) - self.cy) / self.sy
        z = np.zeros_like(xn)

        def pw(b, e):
            return b ** e if e >= 0 else z

        out = []
        for s, p, q in terms:
            if s == "p":
                if kind == "v":
                    c = pw(xn, p) * pw(yn, q)
                elif kind == "dx":
                    c = p * pw(xn, p - 1) * pw(yn, q) / self.sx
                elif kind == "dy":
                    c = q * pw(xn, p) * pw(yn, q - 1) / self.sy
                elif kind == "xx":
                    c = p * (p - 1) * pw(xn, p - 2) * pw(yn, q)
                elif kind == "yy":
                    c = q * (q - 1) * pw(xn, p) * pw(yn, q - 2)
                else:
                    c = p * q * pw(xn, p - 1) * pw(yn, q - 1)
            else:
                sg = 1.0 if s == "R" else -1.0
                # 綴じ目の形は、なめらかさや「回っているだけ」の仮定の対象にしない
                # （綴じ目の丸まりは回転ではなく、行が上下から中央へ寄るような縮み）
                c = np.exp((sg * xn - 1.0) / EDGE) * pw(yn, q) if kind == "v" else z
            out.append(c)
        return np.stack(out, axis=-1)

    def disp(self, x, y):
        """実寸の座標 → (du, dv)（実寸ピクセル）"""
        s = self.scale
        xs, ys = np.asarray(x, float) * s, np.asarray(y, float) * s
        return (self.cols(self.tu, xs, ys) @ self.b) / s, (self.cols(self.tv, xs, ys) @ self.a) / s


def _solve(hl, vl, W, H, iters=4):
    """横の手がかりは y が一定、縦の手がかりは x が一定になるように係数を求める"""
    F = Field(W, H)
    na, nb = len(F.tv), len(F.tu)
    hg, vg = {}, {}
    for l in hl:
        hg.setdefault(l["gid"], len(hg))
    for l in vl:
        vg.setdefault(l["gid"], len(vg))
    ncol = na + nb + len(hg) + len(vg)
    blocks, rhs, w0 = [], [], []
    for l in hl:
        A = np.zeros((len(l["x"]), ncol))
        A[:, :na] = F.cols(F.tv, l["x"], l["y"])
        A[:, na + nb + hg[l["gid"]]] = -1.0
        blocks.append(A), rhs.append(-l["y"]), w0.append(np.full(len(l["x"]), l["w"]))
    for l in vl:
        A = np.zeros((len(l["x"]), ncol))
        A[:, na:na + nb] = F.cols(F.tu, l["x"], l["y"])
        A[:, na + nb + len(hg) + vg[l["gid"]]] = -1.0
        blocks.append(A), rhs.append(-l["x"]), w0.append(np.full(len(l["x"]), l["w"]))
    nd = sum(len(r) for r in rhs)
    # 縦の手がかりのない場所の補い：その場所では回っているだけ（∂du/∂y = −∂dv/∂x）
    xs = np.concatenate([np.linspace(0, W, 14), W * np.array([0.02, 0.05, 0.09, 0.91, 0.95, 0.98])])
    gx, gy = np.meshgrid(xs, np.linspace(0, H, 20))
    gx, gy = gx.ravel(), gy.ravel()
    C = np.zeros((len(gx), ncol))
    C[:, :na] = F.cols(F.tv, gx, gy, "dx")
    C[:, na:na + nb] = F.cols(F.tu, gx, gy, "dy")
    # なめらかさ（手がかりの少ない所で変形が暴れないように）
    S = []
    for terms, off, n_ in ((F.tv, 0, na), (F.tu, na, nb)):
        for kind in ("xx", "yy", "xy"):
            M = np.zeros((len(gx), ncol))
            M[:, off:off + n_] = F.cols(terms, gx, gy, kind)
            S.append(M)
    S = np.vstack(S)
    R = np.zeros((na + nb, ncol))
    R[:, :na + nb] = np.eye(na + nb)
    A_all = np.vstack(blocks + [C, S, R])
    b_all = np.concatenate(rhs + [np.zeros(len(gx) + len(S) + na + nb)])
    w_data = np.concatenate(w0)
    wts = w_data.copy()
    ridge = np.array([0.1 if t[0] != "p" else 0.01 for t in F.tv + F.tu])     # 綴じ目の形は控えめに
    tail = np.concatenate([np.full(len(gx), 0.02 * W), np.full(len(S), SMOOTH), ridge])
    for _ in range(iters):
        w_all = np.concatenate([wts, tail])
        sol = np.linalg.lstsq(A_all * w_all[:, None], b_all * w_all, rcond=None)[0]
        res = A_all[:nd] @ sol - b_all[:nd]
        good = wts > 0
        sig = 1.4826 * np.median(np.abs(res[good])) if good.any() else 1.0
        u = res / max(3.0, 4.0 * sig)
        wts = w_data * np.where(np.abs(u) < 1, (1 - u * u) ** 2, 0.0)
    F.a, F.b = sol[:na], sol[na:na + nb]
    Xs = {g: sol[na + nb + len(hg) + k] for g, k in vg.items()}
    return F, res, wts, Xs


def fit_field(hl, vl, W, H):
    F, res, wts, Xs = _solve(hl, vl, W, H)
    # 上下に離れた縦線でも、ほぼ同じ横位置なら同じ x にそろえる（同じ表の型など）
    if len(Xs) > 1:
        rng = {}
        for l in vl:
            r = rng.setdefault(l["gid"], [1e18, -1e18])
            r[0], r[1] = min(r[0], l["y"].min()), max(r[1], l["y"].max())
        par = {g: g for g in Xs}

        def f(a):
            while par[a] != a:
                a = par[a]
            return a

        ks = sorted(Xs, key=lambda g: Xs[g])
        for i in range(len(ks)):
            for j in range(i + 1, len(ks)):
                if Xs[ks[j]] - Xs[ks[i]] > 0.004 * W:
                    break
                A, B = rng[ks[i]], rng[ks[j]]
                if A[1] < B[0] or B[1] < A[0]:
                    par[f(ks[i])] = f(ks[j])
        changed = False
        for l in vl:
            g = f(l["gid"])
            changed |= g != l["gid"]
            l["gid"] = g
        if changed:
            F, res, wts, Xs = _solve(hl, vl, W, H)
    return F, res, wts


# ------------------------------------------------------------------ 文字の幅をそろえる
def measure_pitch(mask, lines, hc):
    """横書きの行にそって文字の間隔を測る。戻り値: x, y, 間隔, 測れた行の数（縮小画像の座標）"""
    H, W = mask.shape
    half, win, step = max(2, int(0.6 * hc)), int(6 * hc), max(2, int(hc))
    lo, hi = max(3, int(0.7 * hc)), int(1.8 * hc)
    X, Y, P, nlines = [], [], [], 0
    for l in lines:
        x0, x1 = int(l["x"].min()), int(l["x"].max())
        if x1 - x0 < 2 * win:
            continue
        cols = np.arange(x0, x1)
        yc = np.round(np.interp(cols, l["x"], l["y"])).astype(int)
        rows = np.clip(yc[None, :] + np.arange(-half, half + 1)[:, None], 0, H - 1)
        band = (mask[rows, cols[None, :]] > 0).sum(axis=0).astype(float)
        got = 0
        for s0 in range(0, len(cols) - win, step):
            p = band[s0:s0 + win] - band[s0:s0 + win].mean()
            ac = np.correlate(p, p, "full")[win - 1:]
            if ac[0] <= 0:
                continue
            k = lo + int(np.argmax(ac[lo:hi]))
            if ac[k] < 0.3 * ac[0] or k <= lo or k >= hi - 1:
                continue
            den = ac[k - 1] - 2 * ac[k] + ac[k + 1]
            kf = k + (0.5 * (ac[k - 1] - ac[k + 1]) / den if den < 0 else 0.0)
            m = s0 + win // 2
            X.append(cols[m]), Y.append(yc[m]), P.append(kf)
            got += 1
        nlines += got > 0
    return np.array(X, float), np.array(Y, float), np.array(P, float), nlines


def pitch_stretch(X, P, nlines, W):
    """場所ごとの文字の間隔から、横の伸び縮みの変換表を作る（文字のある範囲の幅は変えない）"""
    if nlines < 6 or len(P) < 60:
        return None
    nb = 24
    edges = np.linspace(0, W, nb + 1)
    idx = np.clip(np.searchsorted(edges, X, side="right") - 1, 0, nb - 1)
    cen, med = [], []
    for k in range(nb):
        v = P[idx == k]
        if len(v) >= 6:
            cen.append((edges[k] + edges[k + 1]) / 2)
            med.append(np.median(v))
    if len(cen) < 6 or cen[-1] - cen[0] < 0.5 * W:
        return None
    cen, med = np.array(cen), np.array(med)
    sm = med.copy()
    for i in range(1, len(med) - 1):
        sm[i] = np.median(med[i - 1:i + 2])
    s = np.clip(np.median(P) / sm, 0.85, 1.2)          # その場所を何倍に伸ばすか
    if np.abs(s - 1).max() < 0.03:
        return None
    gx = np.linspace(-0.2 * W, 1.2 * W, 1401)
    sg = np.interp(gx, cen, s)
    cum = np.concatenate([[0.0], np.cumsum((sg[1:] + sg[:-1]) / 2 * np.diff(gx))])
    a, b = cen[0], cen[-1]
    ca, cb = np.interp([a, b], gx, cum)
    cum = a + (cum - ca) * (b - a) / (cb - ca)
    return gx, cum, s


# ------------------------------------------------------------------ 変形を当てはめる
class Mapping:
    """元の画像 → まっすぐにする(F) → 文字の幅をそろえる(stretch) → ページに置く(place)"""

    def __init__(self, F, box):
        self.F, self.box, self.stretch = F, box, None
        self.place = (1.0, 0.0, 0.0, 0.0, 0.0)

    def straighten(self, x, y):
        b = self.box
        du, dv = self.F.disp(np.clip(x, b[0], b[2]), np.clip(y, b[1], b[3]))   # 外はずれを一定に
        return x + du, y + dv

    def fwd(self, x, y, placed=False):
        X, Y = self.straighten(x, y)
        if self.stretch is not None:
            X = np.interp(X, self.stretch[0], self.stretch[1])
        if placed:
            s, Xc, xc, Yc, yc = self.place
            X, Y = xc + s * (X - Xc), yc + s * (Y - Yc)
        return X, Y


def content_points(mask):
    """紙の上の印刷・書き込み（ふちに触れる影や机は除く）の外わくの点"""
    H, W = mask.shape
    n, lab, st, _ = cv2.connectedComponentsWithStats(mask, connectivity=8)
    x, y, w, h, a = st[1:].T
    ok = (x > 1) & (y > 1) & (x + w < W - 1) & (y + h < H - 1) & (w < 0.2 * W) & (h < 0.2 * H) & (a >= 4)
    x, y, w, h = x[ok], y[ok], w[ok], h[ok]
    return (np.concatenate([x, x + w, x, x + w]).astype(float),
            np.concatenate([y, y, y + h, y + h]).astype(float))


def placement(M, px, py, W, H):
    """直した後も中身が紙からはみ出さないように、元の位置へ戻し、必要なら少しだけ縮める"""
    X, Y = M.fwd(px, py)
    x0, x1 = np.percentile(px, [0.1, 99.9])
    y0, y1 = np.percentile(py, [0.1, 99.9])
    X0, X1 = np.percentile(X, [0.1, 99.9])
    Y0, Y1 = np.percentile(Y, [0.1, 99.9])
    m = 0.01 * max(W, H)
    lo_x, hi_x = min(x0, m), W - min(W - x1, m)          # 中身を置いてよい範囲
    lo_y, hi_y = min(y0, m), H - min(H - y1, m)
    s = min(1.0, (hi_x - lo_x) / max(X1 - X0, 1), (hi_y - lo_y) / max(Y1 - Y0, 1))
    xc = np.clip((x0 + x1) / 2, lo_x + s * (X1 - X0) / 2, hi_x - s * (X1 - X0) / 2)
    yc = np.clip((y0 + y1) / 2, lo_y + s * (Y1 - Y0) / 2, hi_y - s * (Y1 - Y0) / 2)
    return s, (X0 + X1) / 2, xc, (Y0 + Y1) / 2, yc


def paper_colour(img):
    s = img[::7, ::7].reshape(-1, 3)
    bright = s[s.max(axis=1) >= np.percentile(s.max(axis=1), 60)]
    return tuple(float(v) for v in np.median(bright, axis=0))


def apply_mapping(img, M, step=16):
    """出力の各点が、元の画像のどこから来るかを求めて引き伸ばす"""
    H, W = img.shape[:2]
    s, Xc, xc, Yc, yc = M.place
    GX, GY = np.meshgrid(np.arange(0, W + step, step, dtype=float), np.arange(0, H + step, step, dtype=float))
    TX, TY = Xc + (GX - xc) / s, Yc + (GY - yc) / s          # ページに置く前の座標
    if M.stretch is not None:
        TX = np.interp(TX, M.stretch[1], M.stretch[0])       # 文字の幅そろえを戻す
    X, Y = TX.copy(), TY.copy()
    for _ in range(6):                                       # まっすぐにする前の点を探す
        fx, fy = M.straighten(X, Y)
        X, Y = X + (TX - fx), Y + (TY - fy)
    dx, dy = (X - GX).astype(np.float32), (Y - GY).astype(np.float32)
    mx, my = np.meshgrid(np.arange(W, dtype=np.float32) / step, np.arange(H, dtype=np.float32) / step)
    mapx = cv2.remap(dx, mx, my, cv2.INTER_LINEAR) + mx * step
    mapy = cv2.remap(dy, mx, my, cv2.INTER_LINEAR) + my * step
    return cv2.remap(img, mapx, mapy, cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT,
                     borderValue=paper_colour(img))


def whiten_edges(img, hc):
    """ページのはし（左右 10%・上下 6%）の影を、紙の白にそろえる（明るくするだけ）"""
    H, W = img.shape[:2]
    k = 8
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    sm = cv2.resize(g, (max(1, W // k), max(1, H // k)), interpolation=cv2.INTER_AREA)
    r = max(3, int(2.5 * hc / k))
    bg = cv2.dilate(sm, _rect(r, r)).astype(np.float32)          # 文字を消した紙の明るさ
    bg = cv2.GaussianBlur(bg, (0, 0), 2.0)
    bg = cv2.resize(bg, (W, H), interpolation=cv2.INTER_LINEAR)
    paper = float(np.percentile(g[H // 4:3 * H // 4:2, W // 4:3 * W // 4:2], 95))
    dx = (np.minimum(np.arange(W), W - 1 - np.arange(W)) / W).astype(np.float32)
    dy = (np.minimum(np.arange(H), H - 1 - np.arange(H)) / H).astype(np.float32)
    wx = np.clip((0.15 - dx) / 0.05, 0, 1)
    wy = np.clip((0.09 - dy) / 0.03, 0, 1)
    out = img.copy()
    t, l = int(np.ceil(0.09 * H)) + 1, int(np.ceil(0.15 * W)) + 1   # 明るくするのは、はしの帯だけ
    for ys, xs in [(slice(0, t), slice(0, W)), (slice(max(t, H - t), H), slice(0, W)),
                   (slice(t, max(t, H - t)), slice(0, l)), (slice(t, max(t, H - t)), slice(max(l, W - l), W))]:
        wgt = np.maximum(wx[None, xs], wy[ys, None])
        gain = 1.0 + (np.clip(paper / np.maximum(bg[ys, xs], 1.0), 1.0, 1.8) - 1.0) * wgt
        out[ys, xs] = np.clip(img[ys, xs].astype(np.float32) * gain[..., None], 0, 255).astype(np.uint8)
    return out


def draw_debug(img, lines, path):
    k = 0.5
    im = cv2.resize(img, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    col = {"rule_h": (255, 0, 0), "text": (0, 160, 0), "rule_v": (0, 0, 255)}
    for name, L in lines.items():
        for l in L:
            pts = (np.stack([l["x"], l["y"]], 1) * k).astype(np.int32)
            cv2.polylines(im, [pts], False, col[name], 2)
    cv2.imencode(".jpg", im)[1].tofile(path)


# ------------------------------------------------------------------ 指を消す
def remove_fingers(img):
    """ページのふちから入りこんだ指（肌色のかたまり）を、紙の白でぬる。戻り値: 画像, 消した数"""
    H, W = img.shape[:2]
    k = max(1, int(round(max(H, W) / 1400)))                    # 速さのため縮めて探す
    sm = cv2.resize(img, (W // k, H // k), interpolation=cv2.INTER_AREA) if k > 1 else img
    h, w = sm.shape[:2]
    ycc = cv2.cvtColor(sm, cv2.COLOR_BGR2YCrCb).astype(np.int16)
    hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV).astype(np.int16)
    cr, cb = ycc[..., 1], ycc[..., 2]
    hue, sat, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    # 肌色: 赤みがあり（Cr 高め・Cb 低め）、赤ペンほど鮮やかではない
    skin = (cr >= 135) & (cr <= 180) & (cb <= 130) & (sat >= 20) & (sat <= 170) & (val >= 60) & \
           ((hue <= 25) | (hue >= 160))
    r = max(3, int(0.004 * max(h, w)))
    disk = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    m = cv2.morphologyEx(skin.astype(np.uint8) * 255, cv2.MORPH_CLOSE, disk)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, disk)               # 赤ペンの細い線は消える
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    edge = 0.02 * max(h, w)
    core = np.zeros_like(m)
    count = 0
    for i in range(1, n):
        x, y, ww, hh, a = st[i]
        if a < 0.0004 * h * w:
            continue
        if x > edge and y > edge and x + ww < w - edge and y + hh < h - edge:
            continue                                            # ふちから入りこんでいないものは指ではない
        core[lab == i] = 255
        count += 1
    if not count:
        return img, 0
    if k > 1:
        core = cv2.resize(core, (W, H), interpolation=cv2.INTER_NEAREST)
    R = max(4, int(0.004 * max(H, W)))
    paint = cv2.dilate(core, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1)))
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    s_full = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)[..., 1]
    text = (g < 150) & (s_full < 20) & (core == 0)              # 指のまわりの印刷の文字は残す
    a = cv2.GaussianBlur((paint > 0).astype(np.float32), (0, 0), 2.0)
    a[text] = 0.0
    paper = np.array(paper_colour(img), np.float32)
    out = img.astype(np.float32) * (1.0 - a[..., None]) + paper * a[..., None]
    return np.clip(out, 0, 255).astype(np.uint8), count


# ------------------------------------------------------------------ 縁取り（写したいページだけにする）
def page_lines(ht, vt, M, f):
    """文字の行（縦書きなら列）の位置: [(x0, x1, y0, y1, 重み)]。M が None なら元の写真の位置"""
    out = []
    for l, tate in [(l, False) for l in ht] + [(l, True) for l in vt]:
        ox, oy = np.asarray(l["x"]) / f, np.asarray(l["y"]) / f
        X, Y = (M.fwd(ox, oy, placed=True) if M is not None else (ox, oy))
        wgt = (Y.max() - Y.min()) if tate else (X.max() - X.min())
        out.append((float(X.min()), float(X.max()), float(Y.min()), float(Y.max()), float(wgt)))
    return out


def _edge_paths(gray, ink, t0, t1, band=0.3):
    """紙のふち（ページの内側へ向かって明るくなる段差）が、上から下まで続いている所を探す。
    紙の上に重なった紙の影・紙の束のふち・綴じ目・机とのさかいめ。少し曲がっていても追える。
    写真の左右のはし（幅の band まで）だけを探す。gray, ink: (H, W)。t0〜t1 行のあいだで確かめる。
    戻り値: [(xs, 向き)]  xs = 各行の x（長さ H）、向き +1 = 右側が紙（ページの左のふち）、-1 = 左側が紙"""
    H, W = gray.shape
    k, r = 2, 4                                         # 1/2 に縮めて、4 行ずつまとめて調べる
    w, hh = W // k, H // k
    h = hh // r * r
    if w < 20 or h < 8 * r:
        return []
    g = cv2.resize(gray, (w, hh), interpolation=cv2.INTER_AREA)[:h].astype(np.float32)
    m = cv2.resize(ink.astype(np.float32), (w, hh), interpolation=cv2.INTER_AREA)[:h] > 0
    m = cv2.dilate(m.astype(np.uint8), _rect(3, 3))
    tall = cv2.morphologyEx(m, cv2.MORPH_OPEN, _rect(1, max(9, h // 12))) > 0   # 長い縦の線（綴じ目など）
    m = (m > 0) & ~tall
    g = np.where(m, cv2.dilate(g, _rect(7, 7)), g)                # 文字はまわりの紙の明るさにしてから
    pl = cv2.GaussianBlur(cv2.dilate(g, _rect(15, 15)), (0, 0), 8)  # その場所の紙の明るさ
    g = cv2.blur(g, (1, 5))
    pad = np.pad(g, ((0, 0), (3, 3)), mode="edge")
    L = (pad[:, 1:w + 1] + pad[:, 2:w + 2]) / 2                   # x-2, x-1
    R = (pad[:, 4:w + 4] + pad[:, 5:w + 5]) / 2                   # x+1, x+2
    near = cv2.dilate(m.astype(np.uint8), _rect(7, 1)) > 0        # 文字のすぐそばは「わからない」
    n = h // r
    i0 = int(np.clip(t0 / (k * r), 0, n - 1))
    i1 = int(np.clip(t1 / (k * r), i0 + 8, n))
    if i1 - i0 < 8:
        return []
    ii = np.arange(i0, i1)
    bl, br = int(band * w), int((1 - band) * w)
    out = []
    for sgn, D, inner in [(1, R - L, R), (-1, L - R, L)]:
        hit = ((D >= np.where(inner >= 252, 2, 3)) & (inner >= pl - 12) & ~near).reshape(n, r, w).any(axis=1)
        unk = (near.reshape(n, r, w).mean(axis=1) >= 0.5) & ~hit
        rew = np.where(hit, 1.0, np.where(unk, 0.0, -0.4))[i0:i1]
        rew[:, bl:br] = -5.0                                      # まん中は探さない
        A = rew[0].copy()
        back = np.zeros((i1 - i0, w), np.int8)
        for i in range(1, i1 - i0):                               # 1 段に 1 画素まで、横へずれてよい
            st = np.stack([np.r_[-np.inf, A[:-1]] - 0.15, A, np.r_[A[1:], -np.inf] - 0.15])
            j = st.argmax(axis=0)
            back[i] = j - 1
            A = st[j, np.arange(w)] + rew[i]
        acc = []
        bk = back.tolist()
        lm = (A >= cv2.dilate(A.reshape(1, -1), _rect(13, 1)).ravel()) & (A >= 0.15 * (i1 - i0))
        for x in sorted(np.nonzero(lm)[0].tolist(), key=lambda v: -A[v])[:20]:   # 見こみのある山だけ
            p = [0] * (i1 - i0)
            p[-1] = cur = x
            for i in range(i1 - i0 - 1, 0, -1):
                cur = min(w - 1, max(0, cur + bk[i][cur]))
                p[i - 1] = cur
            path = np.array(p)
            c = np.polyfit(ii, path, 2)                           # なめらかな線にのっているか
            fx = np.polyval(c, ii)
            xi = np.clip(np.round(fx).astype(int), 0, w - 1)
            hw = np.stack([hit[ii, np.clip(xi + d, 0, w - 1)] for d in range(-2, 3)]).any(axis=0)
            hits = hw.sum()
            miss = (~hw & ~unk[ii, xi]).sum()
            if np.sqrt(np.mean((path - fx) ** 2)) > 2.5 or (fx.max() >= bl and fx.min() < br):
                continue
            if abs(fx[-1] - fx[0]) / (r * len(ii)) > 0.1 or np.abs(np.polyval(np.polyder(c), [ii[0], ii[-1]])).max() / r > 0.2:
                continue                                          # 縦から 6° 以上かたむいた線はふちではない
            if hits < 0.3 * len(ii) or hits < 0.6 * (hits + miss):
                continue
            if any(np.mean(np.abs(q - fx) <= 6) > 0.5 for q, _ in acc):
                continue
            acc.append((fx, path))
        out += [(fx, path, c, sgn) for fx, path in acc]
    res = []
    ys = np.arange(H, dtype=np.float64)
    yc = (ii * r + r / 2.0) * k
    for fx, path, c, sgn in out:                                  # 元の大きさの各行の x にする
        sm = np.convolve(np.pad(path.astype(float), 4, mode="edge"), np.ones(9) / 9, mode="valid")
        v = (fx + np.clip(sm - fx, -3, 3)) * k + k / 2.0
        xs = np.interp(ys, yc, v)
        s = (fx[-1] - fx[0]) * k / (yc[-1] - yc[0])              # 調べた行の外は、まっすぐのばす
        top, bot = ys < yc[0], ys > yc[-1]
        xs[top] = v[0] + s * (ys[top] - yc[0])
        xs[bot] = v[-1] + s * (ys[bot] - yc[-1])
        res.append((xs, sgn))
    return res


def _is_paper_edge(g, m, pos, sgn):
    """見つけた段差が、本当の紙のふちか（印刷の線や、同じ紙の上の線ではないか）。
    g, m: 線が縦になる向きの灰色と文字。pos: 各行の線の位置。sgn: +1 なら右側が紙（ページの内側）"""
    n, w = g.shape
    idx = np.arange(n)

    def take(t):                                                  # t > 0 がページの内側、t < 0 が外側
        p = np.clip(np.round(pos + sgn * t).astype(int), 0, w - 1)
        return g[idx, p], m[idx, p]
    if (np.mean(np.any([take(t)[1] for t in range(-6, 3)], axis=0)) >= 0.5 and
            np.mean(np.any([take(t)[1] for t in range(-20, -11)], axis=0)) < 0.5):
        return False                                              # 細くて黒い線（外はまた紙）= 印刷の線

    def med(lo, hi):
        v = np.concatenate([a[~b] for a, b in (take(t) for t in range(lo, hi + 1))])
        return float(np.median(v)) if len(v) else 0.0
    return abs(med(-20, -8) - med(4, 14)) > 1                     # 外側も同じ明るさの紙 = 同じ紙の上の線


def cut_page(img, lines, hc):
    """縁取り：写したいページだけを残す（やり方は _cut_axis）。戻り値: 画像, 残した割合, 変えたか
    調べるのは長い辺 1400 画素に縮めた写真で、切るのは元の写真。
    残りが半分より小さくなるときや、ほんの少し（3% 未満）しか切らないときは何もしない"""
    H, W = img.shape[:2]
    s = min(1.0, 1400.0 / max(H, W))
    small = cv2.resize(img, (round(W * s), round(H * s)), interpolation=cv2.INTER_AREA) if s < 1 else img
    plan = _cut_plan(small, [(l[0] * s, l[1] * s, l[2] * s, l[3] * s, l[4] * s) for l in lines], hc * s,
                     max(1, int(round(4 * s))))
    if plan is None:
        return img, 1.0, False
    x0, y0, x1, y1, paint = plan
    x0, y0 = int(x0 / s), int(y0 / s)
    x1, y1 = min(W, int(round(x1 / s))), min(H, int(round(y1 / s)))
    kept = (x1 - x0) * (y1 - y0) / float(W * H)
    if kept < 0.5 or (kept >= 0.97 and paint[round(y0 * s):round(y1 * s), round(x0 * s):round(x1 * s)].mean() < 0.01):
        return img, 1.0, False                                    # 半分より小さくなるのはおかしい・ほんの少しなら切らない
    out = img
    if paint.any():
        a = cv2.resize(paint.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
        a = cv2.GaussianBlur(a, (0, 0), 1.5)[..., None]
        pc = np.array(paper_colour(img), np.float32)
        out = np.clip(img.astype(np.float32) * (1 - a) + pc * a, 0, 255).astype(np.uint8)
    out = np.ascontiguousarray(out[y0:y1, x0:x1])
    return whiten_outside(out, hc), kept, True


def _cut_plan(img, lines, hc, k):
    """cut_page の中身。左右 → 上下 → もう一度左右（上下で落とした別の紙の文字をのぞいて）の順に決める。
    k = 元の写真の 4 画素にあたる大きさ。戻り値: (x0, y0, x1, y1, ぬる所)"""
    H, W = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    ink = ink_mask(img) > 0
    paint = np.zeros((H, W), bool)
    first = _cut_axis(gray, ink, lines, hc, k)
    x0, x1, keep = (0, W, lines) if first is None else (first[0], first[1], first[3])
    y0, y1 = 0, H
    tl = [(l[2], l[3], l[0] - x0, l[1] - x0, l[4]) for l in keep]   # 縦横を入れかえて、上下も同じやり方で
    r = _cut_axis(np.ascontiguousarray(gray[:, x0:x1].T), np.ascontiguousarray(ink[:, x0:x1].T), tl, hc, k,
                  use_lines=False)
    if r is not None:
        y0, y1 = r[0], r[1]
        paint[:, x0:x1] |= r[2].T
        keep = [(l[2] + x0, l[3] + x0, l[0], l[1], l[4]) for l in r[3]]
    r = _cut_axis(gray, ink, keep, hc, k) if r is not None else None
    if r is not None:
        x0, x1, keep = r[0], r[1], r[3]
        paint |= r[2]
    elif first is not None:
        paint |= first[2]
    if keep:                                                      # ページの文字は必ず残す
        x0 = max(0, min(x0, int(min(l[0] for l in keep))))
        x1 = min(W, max(x1, int(np.ceil(max(l[1] for l in keep)))))
        y0 = max(0, min(y0, int(min(l[2] for l in keep))))
        y1 = min(H, max(y1, int(np.ceil(max(l[3] for l in keep)))))
    return x0, y0, x1, y1, paint


def _cut_axis(gray, ink, lines, hc, k, use_lines=True):
    """縁取りの左右（上下は縦横を入れかえて使う）。lines: [(x0, x1, y0, y1, 重み)]
    1. 「区切り」で短冊に分ける。強い区切り = 写真のふちまで続く暗い所（机・綴じ目）・本当の紙のふち（影や段差）。
       弱い区切り = 印刷の線や紙の束のような細い線
    2. 文字がいちばん多い短冊が、写したいページ。強い区切りのむこうは別の紙か机なので落とす
    3. 弱い区切りのむこうは、中身が写真のはしで切れていなければ同じページ（広い余白も同じページ）。
       せまい空っぽの短冊はとばして、その先で決める
    戻り値: (x0, x1, ぬる所, 残した行) か None"""
    H, W = gray.shape
    if len(lines) < 3:
        return None
    g = cv2.resize(gray, (max(1, W // k), max(1, H // k)), interpolation=cv2.INTER_AREA)
    h, w = g.shape
    r0 = int(np.clip(min(l[2] for l in lines) / k, 0, h - 1))
    r1 = int(np.clip(max(l[3] for l in lines) / k, r0 + 1, h))
    rad = max(3, int(round(1.5 * hc / k)))
    bg = cv2.dilate(g, _rect(rad, rad))                           # 文字を消した紙の明るさ
    isp = bg >= 0.8 * float(np.percentile(bg[r0:r1], 90))
    out_dark = (~isp[:max(1, h // 50)]).any(axis=0) | (~isp[-max(1, h // 50):]).any(axis=0)
    hard = (isp[r0:r1].mean(axis=0) < 0.5) & out_dark             # 写真のふちまで続く暗い所（机・綴じ目）
    soft = np.zeros(w, bool)
    if use_lines:                                                 # 濃い縦の線（横書きの文字の行は、上下では使わない）
        dark = ((bg.astype(np.int16) - g) > 18).astype(np.uint8)
        soft = cv2.dilate(cv2.morphologyEx(dark, cv2.MORPH_CLOSE, _rect(1, 5)), _rect(3, 1))[r0:r1].mean(axis=0) >= 0.75
    iym = int(np.clip((r0 + r1) * k / 2.0, 0, H - 1))
    vp = [(xs, s, _is_paper_edge(gray, ink, xs, s)) for xs, s in _edge_paths(gray, ink, r0 * k, r1 * k)]
    for xs, s, e in vp:
        c = int(round(xs[iym] / k))
        (hard if e else soft)[max(0, c - 1):min(w, c + 2)] = True
    bar = hard | soft
    if not bar.any():
        return None
    strips, c = [], 0
    while c < w:                                                  # 区切りのあいだの短冊
        if bar[c]:
            c += 1
            continue
        s0 = c
        while c < w and not bar[c]:
            c += 1
        strips.append((s0, c - 1))
    if not strips:
        return None
    n = len(strips)
    score = np.zeros(n)
    for l in lines:
        cc = (l[0] + l[1]) / 2.0 / k
        for i, (a, b) in enumerate(strips):
            if a - 1 <= cc <= b + 1:
                score[i] += l[4]
                break
    main = int(np.argmax(score))
    if score[main] <= 0:
        return None
    ik = cv2.resize(ink.astype(np.float32), (w, h), interpolation=cv2.INTER_AREA) > 0.05
    blob = cv2.dilate(ik.astype(np.uint8), _rect(max(3, int(hc / k) + 1), max(3, int(hc / (2 * k)) + 1)))
    _, lab = cv2.connectedComponents(blob, connectivity=8)
    at_l, at_r = np.unique(lab[:, :1]), np.unique(lab[:, -1:])
    at_l, at_r = at_l[at_l > 0], at_r[at_r > 0]
    min_margin = max(2, int(1.5 * hc / k))
    a0, b0 = strips[main]
    gx = np.arange(w)[None, :] * k + k / 2.0
    ys_k = np.clip(np.arange(h) * k + k // 2, 0, H - 1)
    for xs, s, e in vp:                                           # 本当の紙のふちの外は、中身を数えない（ふちが斜めでも）
        if e and xs[iym] / k < a0:
            ik &= ~(gx < xs[ys_k][:, None])
        elif e and xs[iym] / k > b0:
            ik &= ~(gx > xs[ys_k][:, None])

    def kind(i, j):                                               # 短冊 i（外）を、となりの j（ページ側）に合わせるか
        lo_c, hi_c = (strips[i][1] + 1, strips[j][0] - 1) if i < j else (strips[j][1] + 1, strips[i][0] - 1)
        if hard[lo_c:hi_c + 1].any():
            return "stop"                                         # あいだが机・綴じ目・本当の紙のふち
        a, b = strips[i]
        sub, ls = ik[r0:r1, a:b + 1], lab[r0:r1, a:b + 1]
        tot = int(sub.sum())
        if tot < 0.01 * sub.size:                                 # ほぼ空っぽ：広ければ余白、せまければとばす
            return "join" if b - a + 1 >= min_margin else "pass"
        cut = np.isin(ls[sub], at_l if i < j else at_r).sum() / float(tot)
        return "join" if cut < 0.3 else "stop"                    # 写真のはしで切れている = となりのページなど

    def grow(step):
        best = t = main
        while 0 <= t + step < n:
            kd = kind(t + step, t)
            if kd == "stop":
                break
            t += step
            if kd == "join":
                best = t
        return best
    lo, hi = grow(-1), grow(1)
    x0 = 0 if lo == 0 and strips[0][0] == 0 else strips[lo][0] * k
    x1 = W if hi == n - 1 and strips[-1][1] == w - 1 else (strips[hi][1] + 1) * k
    keep = [l for l in lines if strips[lo][0] - 1 <= (l[0] + l[1]) / 2.0 / k <= strips[hi][1] + 1]
    d = max(3.0, 0.15 * hc)
    paint = np.zeros((H, W), bool)

    def clear_of_text(xs, side):                                  # ページの文字がふちの外に出ていないか
        for l in keep:
            yc = int(np.clip((l[2] + l[3]) / 2.0, 0, H - 1))
            if (side < 0 and l[0] < xs[yc] + d) or (side > 0 and l[1] > xs[yc] - d):
                return False
        return True

    cols = np.arange(W)[None, :]
    if x0 > 0:                                                    # 左の区切りにそって切る
        cand = [(xs, e) for xs, s, e in vp if abs(xs[iym] - x0) <= 3 * k and (s > 0 or not e) and clear_of_text(xs, -1)]
        if cand:
            xs, e = max(cand, key=lambda q: q[0][iym])
            if e:                                                 # 本当の紙のふち：外を紙の白でぬる
                paint |= cols < (xs + d)[:, None]
                x0 = int(max(0, xs.min() + d))
            else:                                                 # 細い線：線は残す
                x0 = int(max(0, xs.min() - 3))
    if x1 < W:
        cand = [(xs, e) for xs, s, e in vp if abs(xs[iym] - x1) <= 3 * k and (s < 0 or not e) and clear_of_text(xs, 1)]
        if cand:
            xs, e = min(cand, key=lambda q: q[0][iym])
            if e:
                paint |= cols > (xs - d)[:, None]
                x1 = int(min(W, xs.max() - d + 1))
            else:
                x1 = int(min(W, xs.max() + 4))
    return x0, x1, paint, keep


def whiten_outside(img, hc):
    """ふちに残った紙の外（机・本のふちなど暗い所）を、紙の白でぬる"""
    H, W = img.shape[:2]
    k = 4
    g = cv2.resize(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), (max(1, W // k), max(1, H // k)),
                   interpolation=cv2.INTER_AREA)
    h, w = g.shape
    bg = cv2.dilate(g, _rect(max(3, int(round(1.5 * hc / k))), max(3, int(round(1.5 * hc / k)))))
    paper = float(np.percentile(bg[h // 4:3 * h // 4, w // 4:3 * w // 4], 90))
    out = (bg < 0.7 * paper).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(out, connectivity=8)
    keep = np.zeros_like(out)
    for i in range(1, n):
        x, y, ww, hh, a = st[i]
        if x == 0 or y == 0 or x + ww >= w or y + hh >= h:       # ふちにつながっている暗い所だけ
            keep[lab == i] = 1
    if not keep.any():
        return img
    keep = cv2.dilate(keep, _rect(3, 3))
    a = cv2.resize(keep.astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR)
    a = cv2.GaussianBlur(a, (0, 0), 2.0)
    pc = np.array(paper_colour(img), np.float32)
    res = img.astype(np.float32) * (1 - a[..., None]) + pc * a[..., None]
    return np.clip(res, 0, 255).astype(np.uint8)


# ------------------------------------------------------------------ 1ページを直す
def dewarp_page(img, debug_path=None, crop=True):
    img, n_finger = remove_fingers(img) if crop else (img, 0)
    H0, W0 = img.shape[:2]
    f = min(1.0, MAX_SIDE / float(max(H0, W0)))
    small = cv2.resize(img, (round(W0 * f), round(H0 * f)), interpolation=cv2.INTER_AREA) if f < 1 else img
    H, W = small.shape[:2]
    mask = ink_mask(small)
    hl, vl, hm, vm = find_ruled(mask, W, H)
    ht, vt, starts, tate, hc = find_text(mask, hm, vm, W, H)

    def outside_tate(l):                       # 縦書きの中で見つけた「線」は文字なので使わない
        xi = np.clip(l["x"].astype(int), 0, W - 1)
        yi = np.clip(l["y"].astype(int), 0, H - 1)
        return (tate[yi, xi] > 0).mean() < 0.5
    hl = [l for l in hl if outside_tate(l)]
    vl = [l for l in vl if outside_tate(l)]
    merge_fragments(hl, W)
    merge_fragments(vl, H)
    for k, l in enumerate(ht + vt):
        l["gid"] = 100000 + k
    for l in vl:
        l["gid"] = 200000 + l["gid"]
    if crop:
        # 縁取り：写したいページだけを残す（まわりに写りこんだ別の紙・机・となりのページを落とす）。
        # 先に切ってから直すと、まわりの紙の文字にまどわされない
        cut, kept, changed = cut_page(img, page_lines(ht, vt, None, f), hc / f)
        if changed:
            out, info = dewarp_page(cut, debug_path, crop=False)
            info["縁取り"] = f"{kept * 100:.0f}%を残した" if kept < 0.995 else "まわりを紙の白でぬった"
            if n_finger:
                info["指など（ふちの肌色）を消した"] = f"{n_finger}か所"
            return out, info
    al = align_groups(starts, vl, hc, H)
    H_feats, V_feats = hl + ht, vl + vt + al
    info = dict(横の線=len({l["gid"] for l in hl}), 文字の行=len(ht), 縦の線=len({l["gid"] for l in vl}),
                縦書きの列=len(vt), 左そろえ=len(al))
    if n_finger:
        info["指など（ふちの肌色）を消した"] = f"{n_finger}か所"
    if debug_path:
        draw_debug(small, {"rule_h": hl, "text": ht + vt, "rule_v": vl + al}, debug_path)
    if len(H_feats) + len(V_feats) < 3:
        info["結果"] = "手がかりが少ないので、そのまま"
        return img, info
    F, res, wts = fit_field(H_feats, V_feats, W, H)
    F.scale = f
    xs = np.concatenate([l["x"] for l in H_feats + V_feats]) / f
    ys = np.concatenate([l["y"] for l in H_feats + V_feats]) / f
    box = (max(0, xs.min() - 0.04 * W0), max(0, ys.min() - 0.04 * H0),
           min(W0, xs.max() + 0.04 * W0), min(H0, ys.max() + 0.04 * H0))
    M = Mapping(F, box)
    # 文字の幅をそろえる（横書きの行が十分あるときだけ）
    px_, py_, pp, nl = measure_pitch(mask, ht, hc)
    if len(pp):
        xf, yf = px_ / f, py_ / f
        Xa, _ = M.straighten(xf - 2, yf)
        Xb, _ = M.straighten(xf + 2, yf)
        Xm, _ = M.straighten(xf, yf)
        st = pitch_stretch(Xm, pp * (Xb - Xa) / 4.0, nl, W0)
        if st is not None:
            M.stretch = st[:2]
            info["文字の幅そろえ"] = f"{st[2].min() * 100:.0f}〜{st[2].max() * 100:.0f}%"
    cx_, cy_ = content_points(mask)
    if len(cx_) < 8:
        cx_, cy_ = xs * f, ys * f
    M.place = placement(M, cx_ / f, cy_ / f, W0, H0)
    s = M.place[0]
    gx, gy = np.meshgrid(np.linspace(box[0], box[2], 30), np.linspace(box[1], box[3], 40))
    tx, ty = M.fwd(gx.ravel(), gy.ravel(), placed=True)
    info["最大の移動量px"] = round(float(np.hypot(tx - gx.ravel(), ty - gy.ravel()).max()), 1)
    # 回転・平行移動・拡大縮小では説明できない「ゆがみ直し」の量（大きすぎたら失敗とみなす）
    A = np.column_stack([gx.ravel(), gy.ravel(), np.ones(gx.size)])
    ax = np.linalg.lstsq(A, tx, rcond=None)[0]
    ay = np.linalg.lstsq(A, ty, rcond=None)[0]
    bend = float(np.hypot(tx - A @ ax, ty - A @ ay).max())
    info["曲がり直しpx"] = round(bend, 1)
    if s < 1:
        info["縮小"] = f"{s * 100:.1f}%"
    if bend > 0.04 * max(W0, H0) or s < 0.9 or abs(np.degrees(np.arctan2(ay[0], ax[0]))) > 10:
        info["結果"] = "補正量が大きすぎるので、そのまま"
        return img, info
    info["あてはめ誤差px"] = round(float(np.sqrt(np.average(res ** 2, weights=np.maximum(wts, 1e-9)))) / f, 2)
    out = whiten_edges(apply_mapping(img, M), hc / f)
    return out, info


# ------------------------------------------------------------------ 見開き（2ページ）
def find_gutter(img):
    """横長の写真が本の見開きなら、綴じ目の x を返す。ちがえば None"""
    H, W = img.shape[:2]
    if W < 1.15 * H:
        return None
    k = 4
    small = cv2.resize(img, (W // k, H // k), interpolation=cv2.INTER_AREA)
    h, w = small.shape[:2]
    m = ink_mask(small)[int(0.05 * h):int(0.95 * h)] > 0
    r = max(1, w // 100)
    dens = np.convolve(m.mean(axis=0), np.ones(2 * r + 1) / (2 * r + 1), mode="same")
    a, b = int(0.35 * w), int(0.65 * w)
    i = a + int(np.argmin(dens[a:b]))
    text = np.median(dens[dens > 0.01]) if (dens > 0.01).any() else 0.0
    left, right = dens[:i].mean(), dens[i:].mean()
    if text == 0 or dens[i] > 0.3 * text or min(left, right) < 0.25 * max(left, right):
        return None
    g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)[int(0.05 * h):int(0.95 * h)]
    bright = np.convolve(np.percentile(g, 90, axis=0), np.ones(2 * r + 1) / (2 * r + 1), mode="same")
    j0, j1 = max(0, i - 3 * r), min(w, i + 3 * r + 1)
    j = j0 + int(np.argmin(bright[j0:j1]))
    if bright[j] > np.median(bright[a:b]) - 6:            # 綴じ目の影が見えないなら見開きではない
        return None
    return j * k


def process_image(img, debug_path=None):
    """1枚の画像を直す。見開きなら左右に分ける。戻り値: [(画像, 情報, 幅の割合), ...]（読む順）"""
    g = find_gutter(img)
    if g is None:
        out, info = dewarp_page(img, debug_path)
        return [(out, info, 1.0)]
    W = img.shape[1]
    res = []
    for k, part in enumerate((img[:, :g], img[:, g:])):
        dbg = (os.path.splitext(debug_path)[0] + f"_{k + 1}.jpg") if debug_path else None
        out, info = dewarp_page(np.ascontiguousarray(part), dbg)
        info["見開き"] = "左ページ" if k == 0 else "右ページ"
        res.append((out, info, part.shape[1] / W))
    tate = sum(r[1].get("縦書きの列", 0) for r in res) > sum(r[1].get("文字の行", 0) for r in res)
    return res[::-1] if tate else res                  # 縦書きの本は右のページが先


# ------------------------------------------------------------------ アプリから使う入口
def fix_b64(b64, max_side=2400, quality=90):
    """スマホのアプリ（復習Scan）から使う入口。
    写真（JPEG を base64 にした文字）を直して、JSON の文字で返す:
      {"pages": [{"b64": 直した JPEG, "w": 幅, "h": 高さ, "info": "縁取り 87%を残した" など}]}
    見開きなら 2 ページになる。大きすぎる写真は長い辺 max_side 画素に縮めてから直す（速さのため）"""
    import base64
    import json
    img = cv2.imdecode(np.frombuffer(base64.b64decode(b64), np.uint8), cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("写真を読めませんでした")
    s = max_side / float(max(img.shape[:2]))
    if s < 1:
        img = cv2.resize(img, (round(img.shape[1] * s), round(img.shape[0] * s)), interpolation=cv2.INTER_AREA)
    pages = []
    for out, info, _ in process_image(img):
        ok, buf = cv2.imencode(".jpg", out, [cv2.IMWRITE_JPEG_QUALITY, quality])
        if not ok:
            raise ValueError("JPEG にできませんでした")
        note = [info.get("見開き", ""), info.get("結果", "")]
        if "縁取り" in info:
            note.append("縁取り " + info["縁取り"])
        if "指など（ふちの肌色）を消した" in info:
            note.append("指など " + info["指など（ふちの肌色）を消した"] + "を消した")
        pages.append({"b64": base64.b64encode(buf.tobytes()).decode("ascii"), "w": int(out.shape[1]),
                      "h": int(out.shape[0]), "info": "・".join(t for t in note if t)})
    return json.dumps({"pages": pages}, ensure_ascii=False)


# ------------------------------------------------------------------ PDF の読み書き
def read_pages(path):
    if not path.lower().endswith(".pdf"):
        img = cv2.imdecode(np.fromfile(path, np.uint8), cv2.IMREAD_COLOR)
        if img is None:
            raise SystemExit("画像を読めませんでした: " + path)
        return [(img, None)]
    from pypdf import PdfReader
    pages = []
    for i, pg in enumerate(PdfReader(path).pages):
        wpt, hpt = float(pg.mediabox.width), float(pg.mediabox.height)
        rot = int(pg.get("/Rotate", 0) or 0) % 360
        img = None
        try:
            datas = []
            xo = pg["/Resources"].get_object().get("/XObject")
            for name in (xo.get_object() if xo is not None else {}):
                ob = xo.get_object()[name].get_object()
                flt = ob.get("/Filter")
                if ob.get("/Subtype") == "/Image" and (flt == "/DCTDecode" or flt == ["/DCTDecode"]):
                    datas.append(ob.get_data())     # JPEG をそのまま（画質を落とさない）
            if not datas:
                datas = [im.data for im in pg.images]
            if datas:
                best = max(datas, key=len)
                img = cv2.imdecode(np.frombuffer(best, np.uint8), cv2.IMREAD_COLOR)
                if img is not None and abs(img.shape[1] / img.shape[0] - wpt / hpt) > 0.02 * wpt / hpt:
                    img = None                      # ページ全体の画像ではない
        except Exception:
            img = None
        if img is None:                             # 画像が入っていない PDF は描いてから
            from pdf2image import convert_from_path
            pil = convert_from_path(path, dpi=200, first_page=i + 1, last_page=i + 1)[0]
            img, rot = cv2.cvtColor(np.array(pil.convert("RGB")), cv2.COLOR_RGB2BGR), 0
        if rot:
            img = np.ascontiguousarray(np.rot90(img, k=-(rot // 90)))
            if rot in (90, 270):
                wpt, hpt = hpt, wpt
        pages.append((img, (wpt, hpt)))
    return pages


def write_pdf(path, imgs, sizes):
    import img2pdf
    jpgs = [cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, JPEG_Q])[1].tobytes() for im in imgs]
    it = iter(sizes)

    def layout(wpx, hpx, ndpi):                     # 元と同じページの大きさにする
        w, h = next(it)
        return w, h, w, h

    with open(path, "wb") as fh:
        fh.write(img2pdf.convert(jpgs, layout_fun=layout))


def main(argv):
    args = [a for a in argv[1:] if not a.startswith("--")]
    debug = "--debug" in argv
    if not args:
        print(__doc__)
        return 1
    src = args[0]
    stem, ext = os.path.splitext(src)
    is_pdf = ext.lower() == ".pdf"
    dst = args[1] if len(args) > 1 else stem + "_補正" + (".pdf" if is_pdf else ".jpg")
    t0 = time.time()
    outs, sizes = [], []
    for i, (img, size) in enumerate(read_pages(src)):
        dbg = (os.path.splitext(dst)[0] + f"_確認{i + 1}.jpg") if debug else None
        pt = size[0] / img.shape[1] if size else None          # 1ピクセルが何ポイントか
        for out, info, frac in process_image(img, dbg):
            print(f"{i + 1}ページ目:", "  ".join(f"{k} {v}" for k, v in info.items()))
            outs.append(out)
            if size:
                sizes.append((out.shape[1] * pt, out.shape[0] * pt))
    if is_pdf:
        write_pdf(dst, outs, sizes)
        names = [dst]
    else:
        base, e = os.path.splitext(dst)
        names = [dst] if len(outs) == 1 else [f"{base}_{k + 1}{e}" for k in range(len(outs))]
        for im, name in zip(outs, names):
            cv2.imencode(".jpg", im, [cv2.IMWRITE_JPEG_QUALITY, JPEG_Q])[1].tofile(name)
    print(f"→ {', '.join(names)}（{time.time() - t0:.1f}秒）")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
