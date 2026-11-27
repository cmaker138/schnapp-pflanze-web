'use strict';
// Pixel-Art für Schnapp-Pflanze. Alle Figuren werden hier Pixel für Pixel
// erzeugt (keine fremden Grafiken). Jede Figur bekommt automatisch eine
// dunkle Umrandung.
window.SPR = (function () {
  const P = {
    k: '#1d1a2f', g: '#46c03f', G: '#24823a', l: '#a3e86a', L: '#d4f7a8',
    o: '#ff9a1f', O: '#d96a00', w: '#ffffff', W: '#dfe3ec', r: '#ee3b52',
    R: '#9c1b35', p: '#ff8fbd', b: '#b0703a', B: '#6e4220', y: '#ffd93b',
    Y: '#f2a900', u: '#a056dc', U: '#6b2fa0', v: '#dcb3f7', c: '#66dcf2',
    C: '#2f86e0', n: '#b9bdc8', N: '#7a7f8e', d: '#40444f', t: '#e8763f',
    T: '#a84a20', s: '#ffd3a3', S: '#e0a46c', m: '#8a6e5e', M: '#5e463b',
    e: '#c9ef6e', E: '#8fc23c'
  };
  const colr = (c) => P[c] || c;

  function inTri(x, y, ax, ay, bx, by, cx, cy) {
    const s = (px, py, qx, qy, rx, ry) => (px - rx) * (qy - ry) - (qx - rx) * (py - ry);
    const d1 = s(x, y, ax, ay, bx, by), d2 = s(x, y, bx, by, cx, cy), d3 = s(x, y, cx, cy, ax, ay);
    const neg = d1 < 0 || d2 < 0 || d3 < 0, pos = d1 > 0 || d2 > 0 || d3 > 0;
    return !(neg && pos);
  }

  class Grid {
    constructor(w, h) { this.w = w; this.h = h; this.a = new Array(w * h).fill(null); }
    inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
    set(x, y, c) { x = Math.floor(x); y = Math.floor(y); if (this.inside(x, y)) this.a[y * this.w + x] = c; return this; }
    get(x, y) { return this.inside(x, y) ? this.a[y * this.w + x] : null; }
    // only: true = nur schon gefüllte Pixel, String = nur Pixel dieser Farbe
    fill(test, c, only) {
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const i = y * this.w + x, cur = this.a[i];
        if (only === true && !cur) continue;
        if (typeof only === 'string' && cur !== only) continue;
        if (test(x + 0.5, y + 0.5)) this.a[i] = c;
      }
      return this;
    }
    ell(cx, cy, rx, ry, c, only) { return this.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c, only); }
    disc(cx, cy, r, c, only) { return this.ell(cx, cy, r, r, c, only); }
    rect(x0, y0, w, h, c) { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) this.set(x, y, c); return this; }
    tri(ax, ay, bx, by, cx, cy, c, only) { return this.fill((x, y) => inTri(x, y, ax, ay, bx, by, cx, cy), c, only); }
    ring(cx, cy, r, th, c) { return this.fill((x, y) => { const d = Math.hypot(x - cx, y - cy); return d <= r && d > r - th; }, c); }
    poly(pts, c) {
      return this.fill((x, y) => {
        let ins = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins;
        }
        return ins;
      }, c);
    }
    line(x0, y0, x1, y1, c) {
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (;;) {
        this.set(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
      return this;
    }
    // Zähne: oberster und unterster Pixel der Farbe col in den Spalten xs wird weiß
    teeth(xs, col) {
      for (const x of xs) {
        let top = -1, bot = -1;
        for (let y = 0; y < this.h; y++) if (this.get(x, y) === col) { if (top < 0) top = y; bot = y; }
        if (top >= 0) this.set(x, top, 'w');
        if (bot > top) this.set(x, bot, 'w');
      }
      return this;
    }
    outline(c) {
      const out = this.a.slice();
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (this.a[y * this.w + x]) continue;
        if (this.get(x + 1, y) || this.get(x - 1, y) || this.get(x, y + 1) || this.get(x, y - 1)) out[y * this.w + x] = c;
      }
      this.a = out;
      return this;
    }
    canvas() {
      const cv = document.createElement('canvas');
      cv.width = this.w; cv.height = this.h;
      const cx = cv.getContext('2d');
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        const c = this.a[y * this.w + x];
        if (!c) continue;
        cx.fillStyle = colr(c);
        cx.fillRect(x, y, 1, 1);
      }
      return cv;
    }
  }

  function mk(w, h, fn, outline = 'k') {
    const g = new Grid(w, h);
    fn(g);
    if (outline) g.outline(outline);
    return g.canvas();
  }

  // ---------- Bauteile ----------
  function pot(g) {
    g.rect(5, 15, 10, 2, 't'); g.rect(6, 17, 8, 2, 'T');
    g.set(6, 15, 'o'); g.set(7, 15, 'o'); g.set(6, 16, 'o');
  }
  function stem(g) {
    g.rect(9, 11, 2, 5, 'G');
    g.ell(5.8, 13.4, 3.1, 1.4, 'l'); g.ell(14.2, 13.4, 3.1, 1.4, 'l');
    g.set(4, 13, 'L'); g.set(15, 13, 'L');
  }

  // ---------- Pflanzen ----------
  function schnapp(open) {
    return mk(20, 20, (g) => {
      stem(g);
      g.disc(9, 8, 6.3, 'G'); g.disc(8.6, 7.4, 5.9, 'g');
      g.disc(5.2, 5.4, 1.15, 'o'); g.disc(4.4, 10.2, 1, 'o'); g.disc(8.6, 12.4, 1, 'o'); g.disc(9.6, 2.6, 0.9, 'o');
      g.set(4, 7, 'L'); g.set(6, 3, 'L');
      const m = open ? 6 : 3.4;
      g.tri(8.6, 8.3, 17, 8.3 - m, 17, 8.3 + m + 0.4, 'R', true);
      g.fill((x, y) => inTri(x, y, 8.6, 8.3, 17, 8.3 - m, 17, 8.3 + m + 0.4) && x > 13.6, null, true);
      g.ell(12, 9.4 + (open ? 1.6 : 0.8), 1.8, 0.9, 'p', 'R');
      g.teeth([10, 12], 'R');
      g.disc(8, 4.6, 1.7, 'w'); g.set(8, 4, 'k'); g.set(8, 5, 'k');
      pot(g);
    });
  }
  function mampfi(chew) {
    return mk(20, 20, (g) => {
      g.ell(4.5, 17, 3.8, 1.6, 'G'); g.ell(15.5, 17, 3.8, 1.6, 'G'); g.ell(10, 17.4, 3.2, 1.4, 'l');
      g.disc(9.5, 10, 7.4, 'U'); g.disc(9, 9.3, 7, 'u');
      g.disc(5.4, 6, 1.2, 'v'); g.disc(4.2, 12, 1.1, 'v'); g.disc(9.4, 3.6, 1, 'v'); g.disc(8.2, 15, 1, 'v');
      if (!chew) {
        g.tri(8, 10, 19, 1.5, 19, 18.5, 'R', true);
        g.fill((x, y) => inTri(x, y, 8, 10, 19, 1.5, 19, 18.5) && x > 13.8, null, true);
        g.ell(11.6, 12, 2.4, 1.2, 'p', 'R');
        g.teeth([10, 12], 'R');
        g.disc(7.4, 5.6, 1.9, 'w'); g.set(8, 5, 'k'); g.set(8, 6, 'k');
      } else {
        g.disc(13.6, 11.6, 3.6, 'u');
        g.line(10, 11, 17, 11, 'R');
        g.set(11, 10, 'w'); g.set(13, 10, 'w'); g.set(15, 10, 'w');
        g.set(6, 6, 'k'); g.set(7, 5, 'k'); g.set(8, 6, 'k');
        g.set(15, 13, 'p'); g.set(16, 13, 'p');
      }
    });
  }
  function blubber(blow) {
    return mk(20, 20, (g) => {
      stem(g);
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; g.disc(10 + Math.cos(a) * 4.3, 7.6 + Math.sin(a) * 4.3, 2.4, 'C'); }
      g.disc(10, 7.6, 4.1, 'c');
      g.set(9, 6, 'k'); g.set(9, 7, 'k'); g.set(12, 6, 'k'); g.set(12, 7, 'k');
      g.set(8, 9, 'p'); g.set(9, 6 - 1, 'w');
      if (blow) { g.disc(14.2, 9.2, 1.5, 'R'); g.set(13, 8, 'w'); }
      else { g.set(13, 9, 'R'); g.set(14, 9, 'R'); }
      pot(g);
    });
  }
  function sonne() {
    return mk(20, 20, (g) => {
      stem(g);
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g.disc(10 + Math.cos(a) * 4.5, 7.8 + Math.sin(a) * 4.5, 2.3, 'y'); }
      g.disc(10, 7.8, 4.4, 'Y');
      g.disc(10, 7.8, 3.6, 'b');
      g.set(8, 6, 'k'); g.set(12, 6, 'k');
      g.set(8, 9, 'k'); g.set(9, 10, 'k'); g.set(10, 10, 'k'); g.set(11, 10, 'k'); g.set(12, 9, 'k');
      g.set(7, 8, 'p'); g.set(13, 8, 'p');
      pot(g);
    });
  }
  function kaktus() {
    return mk(20, 20, (g) => {
      g.ell(3.8, 8.4, 1.9, 3.2, 'G'); g.ell(16.2, 6.6, 1.9, 3.2, 'G');
      g.rect(4, 10, 2, 2, 'G'); g.rect(14, 8, 2, 2, 'G');
      g.ell(10, 10, 5.2, 7.6, 'G'); g.ell(9.5, 9.6, 4.6, 7, 'g');
      [[7, 4], [12, 4], [6, 13], [13, 12], [10, 15], [5, 9], [15, 9]].forEach(([x, y]) => g.set(x, y, 'L'));
      g.disc(10, 2.4, 1.5, 'p'); g.set(10, 2, 'y');
      g.disc(7.5, 8, 1.5, 'w'); g.disc(12, 8, 1.5, 'w'); g.set(10, 8, 'g'); g.set(10, 7, 'g');
      g.set(7, 8, 'k'); g.set(12, 8, 'k');
      g.set(9, 12, 'k'); g.set(10, 13, 'k'); g.set(11, 12, 'k');
      pot(g);
    });
  }

  // ---------- Tiere (schauen nach links) ----------
  function schnecke() {
    return mk(20, 20, (g) => {
      g.ell(9.8, 16.2, 8, 2, 'e'); g.ell(4.8, 12.6, 2.5, 3.6, 'e');
      g.line(4, 10, 3, 6, 'e'); g.line(6, 10, 7, 6, 'e');
      g.disc(2.8, 5, 1.4, 'w'); g.disc(7.2, 5, 1.4, 'w'); g.set(2, 5, 'k'); g.set(6, 5, 'k');
      g.disc(12.4, 10.2, 5.4, 'O'); g.disc(12.2, 9.8, 4.4, 'o');
      g.ring(12.4, 10.2, 2.8, 1, 'O'); g.set(12, 10, 'O'); g.set(10, 7, 'y'); g.set(11, 6, 'y');
      g.set(3, 13, 'k'); g.set(4, 14, 'k'); g.set(5, 14, 'k'); g.set(3, 14, 'p');
      g.set(7, 17, 'E'); g.set(12, 17, 'E'); g.set(16, 17, 'E');
    });
  }
  function hase() {
    return mk(20, 20, (g) => {
      g.ell(5.2, 5, 1.4, 3.6, 'W'); g.ell(8.4, 5.3, 1.4, 3.6, 'W');
      g.ell(5.2, 5.2, 0.6, 2.5, 'p'); g.ell(8.4, 5.5, 0.6, 2.5, 'p');
      g.disc(17, 11.5, 1.8, 'w');
      g.ell(11.8, 13.4, 5.6, 4.2, 'W'); g.ell(11.4, 12.8, 5, 3.5, 'w');
      g.ell(8, 17.4, 2.3, 1.1, 'W'); g.ell(14.5, 17.4, 2.3, 1.1, 'W');
      g.disc(6, 10.4, 3.9, 'w');
      g.set(4, 9, 'k'); g.set(4, 10, 'k');
      g.set(2, 11, 'p'); g.set(3, 13, 'w'); g.set(6, 12, 'p'); g.set(7, 12, 'p');
      g.set(2, 12, 'k');
    });
  }
  function maulwurf() {
    return mk(20, 20, (g) => {
      g.ell(11, 13, 7, 4.8, 'M'); g.ell(10.6, 12.4, 6.4, 4.2, 'm');
      g.ell(3.4, 13.4, 1.9, 1.4, 'p'); g.set(2, 13, 'R');
      g.ell(5.2, 17, 2.2, 1.2, 'p'); g.ell(10, 17.3, 2.2, 1.1, 'p'); g.ell(15, 17.3, 2, 1, 'M');
      g.fill((x, y) => Math.hypot(x - 10, y - 9) <= 4.7 && y < 9, 'y');
      g.rect(5, 8, 11, 1, 'Y');
      g.disc(7.4, 5.8, 1.2, 'w'); g.set(7, 5, 'c');
      g.set(6, 11, 'k'); g.set(5, 15, 'k'); g.set(6, 15, 'k');
    });
  }
  function mound() {
    return mk(20, 20, (g) => {
      g.ell(10, 17, 7.5, 3, 'B'); g.ell(10, 16.4, 6.4, 2.4, 'b');
      g.set(7, 15, 'n'); g.set(12, 16, 'n'); g.set(10, 14, 'S');
      g.line(14, 14, 15, 12, 'g'); g.line(5, 15, 4, 13, 'g');
    });
  }
  function raupe() {
    return mk(20, 20, (g) => {
      const segs = [[16.6, 14.2, 2.2, 'g'], [13.6, 13.6, 2.5, 'l'], [10.4, 13.2, 2.7, 'g'], [7.4, 13, 2.6, 'l']];
      segs.forEach(([x, y, r]) => g.set(Math.floor(x), Math.floor(y + r + 0.4), 'E'));
      segs.forEach(([x, y, r, c]) => g.disc(x, y, r, c));
      g.line(3, 8, 2, 4, 'k'); g.line(6, 8, 7, 4, 'k');
      g.disc(4.4, 11, 3.6, 'r');
      g.disc(2.1, 3.6, 1, 'y'); g.disc(7.4, 3.6, 1, 'y');
      g.disc(3.8, 10, 1.3, 'w'); g.set(3, 10, 'k');
      g.set(2, 12, 'k'); g.set(3, 13, 'k'); g.set(4, 13, 'k'); g.set(6, 12, 'p');
    });
  }
  function schmetterling() {
    return mk(20, 20, (g) => {
      g.ell(5.5, 7.5, 4.2, 4.8, 'p'); g.ell(14.5, 7.5, 4.2, 4.8, 'p');
      g.ell(6.5, 14, 3.4, 3, 'v'); g.ell(13.5, 14, 3.4, 3, 'v');
      g.disc(5, 7, 1.5, 'y'); g.disc(15, 7, 1.5, 'y'); g.disc(7, 14, 1, 'w'); g.disc(13, 14, 1, 'w');
      g.ell(10, 11, 1.3, 6, 'd'); g.line(9, 5, 7, 1, 'k'); g.line(11, 5, 13, 1, 'k');
      g.set(9, 7, 'w'); g.set(11, 7, 'w');
    });
  }
  function waschbaer() {
    return mk(20, 20, (g) => {
      g.ell(16.4, 10.4, 1.9, 4.6, 'n'); g.rect(15, 8, 3, 1, 'd'); g.rect(15, 11, 3, 1, 'd'); g.rect(16, 14, 2, 1, 'd');
      g.ell(12, 13.6, 5.6, 4, 'N'); g.ell(11.6, 13, 5, 3.4, 'n');
      g.ell(8.5, 17.4, 2, 1, 'd'); g.ell(14, 17.4, 2, 1, 'd');
      g.disc(3.8, 5.6, 1.5, 'd'); g.disc(8.6, 5.6, 1.5, 'd');
      g.disc(6.2, 9.8, 4.2, 'n'); g.ell(4.6, 12, 2.8, 1.7, 'w');
      g.rect(2, 8, 3, 2, 'k'); g.rect(6, 8, 3, 2, 'k'); g.set(5, 8, 'k');
      g.set(2, 8, 'w'); g.set(6, 8, 'w');
      g.set(2, 11, 'k'); g.set(3, 13, 'R'); g.set(4, 13, 'R'); g.set(5, 13, 'R'); g.set(4, 14, 'p');
    });
  }
  function dachs() {
    return mk(32, 32, (g) => {
      g.ell(19, 21, 11, 7.5, 'N'); g.ell(18.6, 20.2, 10.4, 6.8, 'n');
      g.ell(18.6, 24, 6, 2.6, 'W');
      g.ell(12, 28.4, 3, 1.6, 'd'); g.ell(25, 28.4, 3, 1.6, 'd');
      g.fill((x, y) => { const d = Math.hypot(x - 26, y - 17); return d <= 3.8 && d > 2.6 && y < 17; }, 'B');
      g.rect(22, 17, 8, 6, 'b'); g.rect(22, 17, 8, 1, 'B');
      [[23, 19], [25, 19], [27, 19], [29, 19], [24, 21], [26, 21], [28, 21]].forEach(([x, y]) => g.set(x, y, 'r'));
      g.disc(4.4, 9.4, 1.9, 'd'); g.disc(14.6, 9.4, 1.9, 'd');
      g.disc(9.5, 15, 7, 'w');
      g.ell(6.6, 13.6, 1.6, 5.6, 'd'); g.ell(12.4, 13.6, 1.6, 5.6, 'd');
      g.set(6, 14, 'w'); g.set(12, 14, 'w'); g.set(6, 15, 'k'); g.set(12, 15, 'k');
      g.ell(3.8, 18.4, 2, 1.4, 'k');
      g.line(5, 21, 9, 21, 'R'); g.set(10, 20, 'R'); g.set(7, 22, 'p');
      g.rect(5, 6, 9, 3, 'y');
      g.tri(5, 6.5, 7.5, 6.5, 5.8, 2.6, 'y'); g.tri(7.8, 6.5, 11.2, 6.5, 9.5, 1.8, 'y'); g.tri(11.5, 6.5, 14, 6.5, 13.2, 2.6, 'y');
      g.set(9, 7, 'r'); g.set(6, 7, 'c'); g.set(12, 7, 'c');
    });
  }

  // ---------- Kleinkram ----------
  const misc = {
    sun: () => mk(18, 18, (g) => {
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.disc(9 + Math.cos(a) * 6.6, 9 + Math.sin(a) * 6.6, 1.5, 'Y'); }
      g.disc(9, 9, 5.4, 'Y'); g.disc(9, 8.6, 4.8, 'y');
      g.set(7, 8, 'k'); g.set(11, 8, 'k'); g.set(7, 10, 'k'); g.set(8, 11, 'k'); g.set(9, 11, 'k'); g.set(10, 11, 'k'); g.set(11, 10, 'k');
      g.set(6, 6, 'w'); g.set(6, 10, 'o'); g.set(12, 10, 'o');
    }),
    berry: () => mk(8, 8, (g) => { g.disc(4, 4, 2.6, 'r'); g.set(3, 3, 'w'); g.set(4, 1, 'G'); }, 'R'),
    bubble: () => mk(12, 12, (g) => { g.disc(6, 6, 5, 'rgba(190,240,255,0.35)'); g.ring(6, 6, 5, 1, 'c'); g.set(4, 3, 'w'); g.set(3, 4, 'w'); }, null),
    bigbubble: () => mk(28, 28, (g) => {
      g.disc(14, 14, 13, 'rgba(190,240,255,0.30)'); g.ring(14, 14, 13, 1.2, 'c');
      g.set(8, 6, 'w'); g.set(7, 7, 'w'); g.set(6, 8, 'w'); g.set(9, 6, 'w');
    }, null),
    carrot: () => mk(12, 16, (g) => {
      g.tri(2.6, 4.5, 9.4, 4.5, 6, 15.5, 'o'); g.set(5, 7, 'O'); g.set(7, 9, 'O'); g.set(5, 11, 'O');
      g.ell(4.6, 2.6, 1.2, 2.1, 'g'); g.ell(7.4, 2.6, 1.2, 2.1, 'G'); g.ell(6, 2.2, 1, 2.2, 'l');
    }),
    heart: () => mk(9, 8, (g) => { g.disc(3, 3, 2.2, 'p'); g.disc(6, 3, 2.2, 'p'); g.tri(0.8, 3.6, 8.2, 3.6, 4.5, 7.6, 'p'); g.set(2, 2, 'w'); }, 'R'),
    leaf: () => mk(5, 5, (g) => { g.ell(2.5, 2.5, 2.2, 1.3, 'l'); }, 'G'),
    hand: () => mk(14, 16, (g) => {
      g.rect(5, 1, 3, 8, 's'); g.ell(7, 11.5, 4.6, 3.8, 's'); g.rect(3, 8, 8, 3, 's');
      g.set(6, 1, 'w'); g.line(4, 10, 4, 12, 'S'); g.line(10, 10, 10, 12, 'S');
    }),
    lock: () => mk(12, 14, (g) => {
      g.fill((x, y) => { const d = Math.hypot(x - 6, y - 5.5); return d <= 3.8 && d >= 2.2 && y < 6.6; }, 'n');
      g.rect(2, 6, 8, 7, 'Y'); g.rect(3, 7, 6, 5, 'y'); g.rect(5, 8, 2, 3, 'B');
    }),
    shovel: () => mk(16, 16, (g) => {
      g.line(14, 1, 8, 7, 'b'); g.line(13, 1, 7, 7, 'b'); g.rect(12, 1, 3, 2, 'B');
      g.poly([[6.5, 6], [10, 9.5], [6, 14.5], [1.5, 14.5], [1.5, 10]], 'n'); g.set(4, 10, 'w'); g.set(3, 11, 'w');
    }),
    star: () => mk(13, 13, (g) => g.poly(starPts(6.5, 7, 6, 2.6), 'y')),
    star0: () => mk(13, 13, (g) => g.poly(starPts(6.5, 7, 6, 2.6), 'N')),
    flag: () => mk(10, 14, (g) => { g.rect(1, 1, 1, 13, 'B'); g.tri(2, 1, 9.5, 3.6, 2, 6.4, 'r'); }),
    picnic: () => mk(20, 12, (g) => {
      g.rect(1, 4, 18, 7, 'w'); for (let x = 1; x < 19; x += 2) for (let y = 4; y < 11; y++) if ((x + y) % 4 < 2) g.set(x, y, 'r');
      g.disc(5, 3.5, 2, 'r'); g.set(5, 1, 'G'); g.disc(10, 3, 2.2, 'y'); g.ell(15, 3.4, 2.4, 1.6, 'o');
    })
  };
  function starPts(cx, cy, ro, ri) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return pts;
  }

  const make = {
    schnapp: () => schnapp(false), schnapp2: () => schnapp(true),
    mampfi: () => mampfi(false), mampfi2: () => mampfi(true),
    blubber: () => blubber(false), blubber2: () => blubber(true),
    sonne, kaktus, schnecke, hase, maulwurf, mound, raupe, schmetterling, waschbaer, dachs
  };
  Object.assign(make, misc);

  const cache = {}, wcache = {};
  function get(name) {
    if (!cache[name]) { if (!make[name]) return null; cache[name] = make[name](); }
    return cache[name];
  }
  // Weiße Silhouette (für Treffer-Blinken)
  function white(name) {
    if (!wcache[name]) {
      const src = get(name); if (!src) return null;
      const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
      const cx = cv.getContext('2d'); cx.drawImage(src, 0, 0);
      cx.globalCompositeOperation = 'source-in'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      wcache[name] = cv;
    }
    return wcache[name];
  }
  return { get, white, names: Object.keys(make), P };
})();
