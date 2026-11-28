'use strict';
// Comic-Grafik für Schnapp-Pflanze. Alle Figuren werden hier als Vektor-Zeichnung
// erzeugt (keine fremden Grafiken) und in der Auflösung gerendert, die das Gerät braucht.
// Koordinaten in "Einheiten": Figuren 20x20 (Dachs 32x32), unten = Boden, Tiere schauen nach links.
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
  const col = (c) => P[c] || c;
  const INK = '#1d1a2f';
  const PAD = 1;              // Rand in Einheiten für die Kontur
  const OUT = 0.5;            // Konturdicke außen (Einheiten)
  const LINE = 0.3;           // Linien innen (Einheiten)

  // ---------- Zeichen-Helfer (alle Maße in Einheiten) ----------
  let X = null; // aktueller Canvas-Kontext, auf Einheiten skaliert
  function grad(cx, cy, r, base, light, dark) {
    const g = X.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.05, cx, cy, r * 1.15);
    g.addColorStop(0, col(light || base)); g.addColorStop(0.55, col(base)); g.addColorStop(1, col(dark || base));
    return g;
  }
  function fillStroke(fill, line) {
    X.fillStyle = fill; X.fill();
    if (line !== false) { X.lineWidth = LINE; X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke(); }
  }
  function ell(cx, cy, rx, ry, fill, line, rot) {
    X.beginPath(); X.ellipse(cx, cy, rx, ry, rot || 0, 0, Math.PI * 2);
    fillStroke(typeof fill === 'string' ? col(fill) : fill, line);
  }
  function ball(cx, cy, rx, ry, base, light, dark, line, rot) {
    ell(cx, cy, rx, ry, grad(cx, cy, Math.max(rx, ry), base, light, dark), line, rot);
  }
  function poly(pts, fill, line) {
    X.beginPath(); pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.closePath();
    fillStroke(typeof fill === 'string' ? col(fill) : fill, line);
  }
  function stroke(pts, color, w, close) {
    X.beginPath(); pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); if (close) X.closePath();
    X.lineWidth = w || LINE; X.strokeStyle = col(color || INK); X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke();
  }
  function arcLine(cx, cy, r, a0, a1, color, w) {
    X.beginPath(); X.arc(cx, cy, r, a0, a1);
    X.lineWidth = w || LINE; X.strokeStyle = col(color || INK); X.lineCap = 'round'; X.stroke();
  }
  function shine(cx, cy, rx, ry, a, rot) { X.save(); X.globalAlpha = a || 0.55; ell(cx, cy, rx, ry, '#ffffff', false, rot === undefined ? -0.5 : rot); X.restore(); }
  let SLEEP = false;      // Schlaf-Versionen: Augen zu
  function eye(cx, cy, r, lx, ly) {
    if (SLEEP) { arcLine(cx, cy - r * 0.15, r * 0.75, 0.25, Math.PI - 0.25, INK, Math.max(0.35, r * 0.22)); return; }
    ell(cx, cy, r * 0.85, r, '#ffffff');
    ell(cx + (lx || 0) * r * 0.35, cy + (ly || 0) * r * 0.3, r * 0.48, r * 0.58, INK, false);
    ell(cx + (lx || 0) * r * 0.35 + r * 0.18, cy + (ly || 0) * r * 0.3 - r * 0.25, r * 0.17, r * 0.17, '#ffffff', false);
  }
  function dot(cx, cy, r, c) { if (SLEEP) { arcLine(cx, cy - r * 0.3, r * 1.1, 0.3, Math.PI - 0.3, INK, 0.35); return; } ell(cx, cy, r, r * 1.15, c || INK, false); ell(cx + r * 0.3, cy - r * 0.4, r * 0.32, r * 0.32, '#ffffff', false); }
  function blush(cx, cy, r) { X.save(); X.globalAlpha = 0.6; ell(cx, cy, r, r * 0.6, 'p', false); X.restore(); }
  function clipEll(cx, cy, rx, ry, fn) { X.save(); X.beginPath(); X.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); X.clip(); fn(); X.restore(); }
  function leaf(cx, cy, len, ang, c) {
    X.save(); X.translate(cx, cy); X.rotate(ang);
    X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, -len * 0.42, len, 0); X.quadraticCurveTo(len * 0.5, len * 0.42, 0, 0);
    const g = X.createLinearGradient(0, -len * 0.4, 0, len * 0.4); g.addColorStop(0, col('L')); g.addColorStop(1, col(c || 'g'));
    fillStroke(g);
    stroke([[len * 0.1, 0], [len * 0.8, 0]], 'G', 0.18);
    X.restore();
  }

  // ---------- Bauteile ----------
  function pot() {
    const g = X.createLinearGradient(6, 0, 14, 0); g.addColorStop(0, col('o')); g.addColorStop(0.5, col('t')); g.addColorStop(1, col('T'));
    poly([[6.2, 16.6], [13.8, 16.6], [13, 19.3], [7, 19.3]], g);
    X.beginPath(); X.roundRect ? X.roundRect(5, 15.1, 10, 1.9, 0.6) : X.rect(5, 15.1, 10, 1.9);
    const g2 = X.createLinearGradient(0, 15, 0, 17); g2.addColorStop(0, '#f39a63'); g2.addColorStop(1, col('t'));
    fillStroke(g2);
    shine(6.6, 15.7, 0.9, 0.3, 0.5, 0);
  }
  function stem(x) {
    x = x || 10;
    stroke([[x, 16], [x, 12.5], [x - 0.6, 10]], 'G', 1.6);
    stroke([[x, 16], [x, 12.5], [x - 0.6, 10]], 'g', 0.9);
    leaf(x - 0.2, 14.2, 5, Math.PI + 0.35);
    leaf(x + 0.2, 14.2, 5, -0.35);
  }

  // ---------- Pflanzen ----------
  function schnapp(open) {
    stem(10);
    head(9, 8, 6.3, open, false);
    pot();
  }
  // Schnapp-Kopf; gezeichnet im Original-Maß (Mitte 9/8, Radius 6.3) und auf (hx, hy, hr) skaliert, flip = schaut nach links
  function head(hx, hy, hr, open, flip) {
    const s = hr / 6.3;
    X.save(); X.translate(hx, hy); X.scale(flip ? -s : s, s); X.translate(-9, -8);
    const cx = 9, cy = 8, r = 6.3, vx = 10.2, vy = 8.6;
    const th = open ? 0.95 : 0.6;
    const pU = [cx + Math.cos(-th) * r, cy + Math.sin(-th) * r], pL = [cx + Math.cos(th) * r, cy + Math.sin(th) * r];
    // Rachen
    X.beginPath(); X.moveTo(vx, vy); X.lineTo(pU[0] - 0.4, pU[1] + 0.3); X.quadraticCurveTo(cx + r * 0.7, cy, pL[0] - 0.4, pL[1] - 0.3); X.closePath();
    const gm = X.createRadialGradient(vx + 1, vy, 0.2, vx + 2, vy, 4); gm.addColorStop(0, '#5e0f22'); gm.addColorStop(1, col('R'));
    fillStroke(gm);
    X.save(); X.clip(); ell(vx + 2.6, vy + (open ? 2.2 : 1.2), 2.4, 1.1, 'p', false); X.restore();
    // Kopf
    X.beginPath(); X.moveTo(vx, vy); X.lineTo(pU[0], pU[1]); X.arc(cx, cy, r, -th, th, true); X.closePath();
    fillStroke(grad(cx, cy, r, 'g', 'L', 'G'));
    X.save(); X.clip();
    ell(5.1, 5.6, 1.15, 1.25, 'o', false); ell(4.2, 10.4, 1, 1.05, 'o', false); ell(8.4, 12.7, 1, 0.9, 'o', false); ell(9.6, 2.6, 0.9, 0.8, 'o', false); ell(12.4, 3.8, 0.7, 0.65, 'o', false);
    shine(5.6, 3.6, 1.6, 0.8, 0.45);
    X.restore();
    // Zähne
    const tooth = (ax, ay, bx, by, n, down) => {
      for (let i = 0; i < n; i++) {
        const t = 0.3 + i * 0.27, x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
        poly([[x - 0.75, y], [x + 0.75, y], [x + 0.15, y + (down ? 1.5 : -1.5)]], '#ffffff', true);
      }
    };
    tooth(vx, vy, pU[0], pU[1], 3, true);
    tooth(vx, vy, pL[0], pL[1], 3, false);
    eye(7.8, 4.6, 1.9, 0.5, 0.1);
    X.restore();
  }
  function doppel(open) {
    X.beginPath(); X.moveTo(10, 16); X.lineTo(10, 12.4); X.quadraticCurveTo(10, 10.6, 6.4, 10); X.moveTo(10, 12.4); X.quadraticCurveTo(10, 10.6, 13.6, 10);
    X.lineWidth = 1.6; X.strokeStyle = col('G'); X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke();
    X.lineWidth = 0.9; X.strokeStyle = col('g'); X.stroke();
    leaf(9.8, 14.4, 4.4, Math.PI + 0.3); leaf(10.2, 14.4, 4.4, -0.3);
    head(5.6, 7, 4.5, open, true);
    head(14.4, 7, 4.5, open, false);
    pot();
  }
  function kirsche() {
    X.beginPath(); X.moveTo(6.8, 10); X.quadraticCurveTo(7.4, 5.6, 11, 3.4); X.moveTo(13.2, 11); X.quadraticCurveTo(13.4, 6.6, 11, 3.4);
    X.lineWidth = 0.95; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.5; X.strokeStyle = col('G'); X.stroke();
    leaf(11, 3.5, 4.2, -0.35);
    poly(starPath(10.6, 2.4, 1.6, 0.6), '#ffe14a', false);
    ell(10.6, 2.4, 0.5, 0.5, '#ffffff', false);
    const face = (x, y) => {
      dot(x - 1.2, y - 0.3, 0.5); dot(x + 1.2, y - 0.3, 0.5);
      stroke([[x - 2, y - 1.6], [x - 0.7, y - 1.1]], INK, 0.38); stroke([[x + 2, y - 1.6], [x + 0.7, y - 1.1]], INK, 0.38);
      X.beginPath(); X.moveTo(x - 1.3, y + 1); X.quadraticCurveTo(x, y + 2.3, x + 1.3, y + 1); X.closePath(); fillStroke(col('R'));
    };
    ball(6.8, 13.6, 4.2, 4.1, 'r', '#ff9aa8', 'R'); shine(5.2, 11.4, 1.1, 0.6, 0.6); face(6.8, 13.8);
    ball(13.2, 14.6, 4.2, 4.1, 'r', '#ff9aa8', 'R'); shine(11.6, 12.4, 1.1, 0.6, 0.6); face(13.2, 14.8);
  }
  function atompilz() {
    X.beginPath(); X.moveTo(7, 18.8); X.quadraticCurveTo(6.2, 13.4, 7.6, 10.4); X.lineTo(12.4, 10.4); X.quadraticCurveTo(13.8, 13.4, 13, 18.8); X.closePath();
    fillStroke(grad(10, 14.5, 5, '#fff3dc', '#ffffff', '#e2c08c'));
    dot(8.7, 14, 0.55); dot(11.3, 14, 0.55);
    arcLine(10, 15, 1.2, 0.35, Math.PI - 0.35, INK, 0.38);
    blush(7.8, 15.6, 0.7); blush(12.2, 15.6, 0.7);
    X.save();
    X.beginPath(); X.moveTo(1.2, 11); X.bezierCurveTo(1.2, 1.6, 18.8, 1.6, 18.8, 11); X.quadraticCurveTo(10, 13.2, 1.2, 11); X.closePath();
    fillStroke(grad(10, 6.5, 9, '#7b4fe0', '#c0a8ff', '#3a2088'));
    X.clip();
    ell(4.4, 8.6, 1.3, 1.1, '#a6ff7a', false); ell(15.6, 8.4, 1.2, 1, '#a6ff7a', false); ell(8, 3.9, 0.9, 0.7, '#a6ff7a', false); ell(14, 4.6, 0.7, 0.6, '#a6ff7a', false);
    shine(5.6, 5.2, 1.8, 0.7, 0.4);
    X.restore();
    for (const a of [0, Math.PI / 3, -Math.PI / 3]) { X.beginPath(); X.ellipse(10.4, 7.6, 3, 1.05, a, 0, Math.PI * 2); X.lineWidth = 0.38; X.strokeStyle = '#ffd93b'; X.stroke(); }
    ell(10.4, 7.6, 0.65, 0.65, '#ffd93b', false);
  }
  function mampfi(chew) {
    leaf(9, 17.6, 5.5, Math.PI + 0.15, 'G'); leaf(11, 17.6, 5.5, -0.15, 'G');
    const cx = 9.4, cy = 9.8, r = 7.3;
    if (!chew) {
      const th = 0.8, vx = 9.4, vy = 10.6;
      const pU = [cx + Math.cos(-th) * r, cy + Math.sin(-th) * r], pL = [cx + Math.cos(th) * r, cy + Math.sin(th) * r];
      X.beginPath(); X.moveTo(vx, vy); X.lineTo(pU[0] - 0.4, pU[1] + 0.3); X.quadraticCurveTo(cx + r * 0.72, cy + 0.6, pL[0] - 0.4, pL[1] - 0.3); X.closePath();
      fillStroke(col('R'));
      X.save(); X.clip(); ell(vx + 3.4, vy + 2.4, 3, 1.4, 'p', false); X.restore();
      X.beginPath(); X.moveTo(vx, vy); X.lineTo(pU[0], pU[1]); X.arc(cx, cy, r, -th, th, true); X.closePath();
      fillStroke(grad(cx, cy, r, 'u', 'v', 'U'));
      X.save(); X.clip();
      ell(5.2, 6, 1.3, 1.3, 'v', false); ell(4, 12.2, 1.1, 1.1, 'v', false); ell(9.4, 3.4, 1, 1, 'v', false); ell(8, 15.4, 1, 0.9, 'v', false);
      shine(5.4, 4.6, 1.8, 0.9, 0.4);
      X.restore();
      for (let i = 1; i <= 3; i++) {
        const t = 0.22 + i * 0.2;
        let x = vx + (pU[0] - vx) * t, y = vy + (pU[1] - vy) * t; poly([[x - 0.65, y], [x + 0.65, y], [x, y + 1.2]], '#ffffff');
        x = vx + (pL[0] - vx) * t; y = vy + (pL[1] - vy) * t; poly([[x - 0.65, y], [x + 0.65, y], [x, y - 1.2]], '#ffffff');
      }
      eye(7, 5.4, 2, 0.5, 0);
    } else {
      ball(13.8, 11.6, 3.8, 3.4, 'u', 'v', 'U');
      ball(cx, cy, r, r, 'u', 'v', 'U');
      clipEll(cx, cy, r, r, () => { ell(5.2, 6, 1.3, 1.3, 'v', false); ell(4, 12.2, 1.1, 1.1, 'v', false); ell(9.4, 3.4, 1, 1, 'v', false); shine(5.4, 4.6, 1.8, 0.9, 0.4); });
      X.beginPath(); X.moveTo(10, 11.6); X.bezierCurveTo(12, 10.6, 14, 12.4, 16.6, 11.2);
      X.lineWidth = 0.45; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke();
      arcLine(6.4, 6.4, 1.1, Math.PI * 1.1, Math.PI * 1.9, INK, 0.45);
      blush(14.6, 13.4, 1.3);
    }
  }
  function blubber(blow) {
    stem(10);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 + 0.3;
      ball(10 + Math.cos(a) * 4.3, 7.6 + Math.sin(a) * 4.3, 2.5, 2.2, 'C', '#8fd0ff', '#1d5fae', true, a);
    }
    ball(10, 7.6, 4.2, 4.2, 'c', '#d8f8ff', '#39b6d6');
    dot(9, 6.4, 0.55); dot(11.8, 6.4, 0.55);
    blush(8.2, 8.8, 0.9);
    if (blow) { ell(14.2, 9.2, 1.4, 1.5, 'R'); ell(14.2, 9.4, 0.7, 0.7, '#5e0f22', false); }
    else ell(13.4, 9.2, 0.7, 0.6, 'R');
    pot();
  }
  function sonne() {
    stem(10);
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5 + 0.2;
      ball(10 + Math.cos(a) * 4.6, 7.8 + Math.sin(a) * 4.6, 2.3, 1.25, 'y', '#fff3a0', 'Y', true, a);
    }
    ball(10, 7.8, 3.8, 3.8, 'b', '#d99a5a', 'B');
    dot(8.6, 6.8, 0.5); dot(11.4, 6.8, 0.5);
    arcLine(10, 8, 1.8, 0.3, Math.PI - 0.3, INK, 0.4);
    blush(7.6, 8.7, 0.8); blush(12.4, 8.7, 0.8);
    pot();
  }
  function kaktus() {
    const body = (x, y, rx, ry) => ball(x, y, rx, ry, 'g', 'l', 'G');
    X.beginPath(); X.moveTo(5, 12); X.quadraticCurveTo(3, 12, 3.2, 8); X.lineWidth = 2.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke();
    X.lineWidth = 2; X.strokeStyle = col('g'); X.stroke();
    X.beginPath(); X.moveTo(15, 10); X.quadraticCurveTo(17, 10, 16.8, 6.2); X.lineWidth = 2.6; X.strokeStyle = INK; X.stroke();
    X.lineWidth = 2; X.strokeStyle = col('g'); X.stroke();
    body(10, 10, 5.2, 7.6);
    clipEll(10, 10, 5.2, 7.6, () => { stroke([[7.4, 3.2], [7.4, 17]], 'G', 0.2); stroke([[12.6, 3.2], [12.6, 17]], 'G', 0.2); shine(7.6, 5, 1, 2.4, 0.35, 0); });
    [[6, 6], [14, 6], [5.6, 12], [14.4, 12.4], [10, 15.6], [8, 14], [12, 3.8]].forEach(([x, y]) => stroke([[x, y], [x + (x < 10 ? -0.7 : 0.7), y - 0.5]], '#f4ffe0', 0.22));
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; ell(10 + Math.cos(a) * 0.9, 2.4 + Math.sin(a) * 0.9, 0.85, 0.85, 'p', true); }
    ell(10, 2.4, 0.6, 0.6, 'y', false);
    eye(8, 8, 1.6, 0, 0.6); eye(12, 8, 1.6, 0, 0.6);
    arcLine(10, 11, 1.4, 0.4, Math.PI - 0.4, INK, 0.4);
    pot();
  }

  // ---------- Tiere ----------
  function schnecke() {
    ball(9.8, 16.4, 8, 2.1, 'e', '#ecffb0', 'E');
    ball(4.9, 12.6, 2.6, 3.7, 'e', '#ecffb0', 'E');
    stroke([[4.2, 10], [3, 6.2]], INK, 0.95); stroke([[4.2, 10], [3, 6.2]], 'e', 0.55);
    stroke([[5.8, 10], [7, 6.2]], INK, 0.95); stroke([[5.8, 10], [7, 6.2]], 'e', 0.55);
    eye(3, 5.2, 1.35, -0.6, 0); eye(7, 5.2, 1.35, -0.6, 0);
    ball(12.4, 10.2, 5.4, 5.4, 'o', '#ffd08a', 'O');
    X.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.1) { const rr = 0.3 + a * 0.27, x = 12.6 + Math.cos(a) * rr, y = 10.2 + Math.sin(a) * rr; a ? X.lineTo(x, y) : X.moveTo(x, y); }
    X.lineWidth = 0.45; X.strokeStyle = col('O'); X.stroke();
    shine(10.4, 7, 1.4, 0.7, 0.5);
    arcLine(3.8, 13.2, 1.1, 0.4, Math.PI - 0.6, INK, 0.35);
    blush(5.8, 13.6, 0.8);
  }
  function hase() {
    const earF = (x, rot) => { ball(x, 4.6, 1.5, 3.7, 'w', '#ffffff', 'W', true, rot); ell(x, 4.9, 0.65, 2.6, 'p', false, rot); };
    earF(5.2, -0.15); earF(8.4, 0.12);
    ball(17, 11.6, 1.8, 1.8, 'w', '#ffffff', 'W');
    ball(11.8, 13.4, 5.6, 4.2, 'w', '#ffffff', 'W');
    ball(8, 17.4, 2.3, 1.1, 'w', '#ffffff', 'W'); ball(14.5, 17.4, 2.3, 1.1, 'w', '#ffffff', 'W');
    ball(6, 10.4, 3.9, 3.7, 'w', '#ffffff', 'W');
    dot(4.4, 9.4, 0.6);
    ell(2.3, 10.9, 0.65, 0.5, 'p');
    poly([[2.6, 11.8], [3.6, 11.8], [3.5, 13], [2.7, 13]], '#ffffff');
    blush(5.6, 11.8, 1);
  }
  function maulwurf() {
    ball(11, 13, 7, 4.8, 'm', '#b39383', 'M');
    clipEll(11, 13, 7, 4.8, () => ell(9.5, 16, 5, 2, '#a88a7a', false));
    ell(3.4, 13.4, 1.9, 1.4, 'p'); ell(2.1, 13.2, 0.5, 0.45, 'R', false);
    ball(5.2, 17, 2.2, 1.2, 'p', '#ffd0e3', '#e86c9e'); ball(10, 17.3, 2.2, 1.1, 'p', '#ffd0e3', '#e86c9e'); ball(15, 17.3, 2, 1, 'M');
    X.beginPath(); X.arc(10, 9, 4.7, Math.PI, 0); X.closePath(); fillStroke(grad(10, 7, 4.7, 'y', '#fff3a0', 'Y'));
    X.beginPath(); X.roundRect ? X.roundRect(4.6, 8.4, 11, 1.2, 0.5) : X.rect(4.6, 8.4, 11, 1.2); fillStroke(col('Y'));
    ell(7.4, 5.8, 1.25, 1.25, '#ffffff'); ell(7.4, 5.8, 0.6, 0.6, '#bff6ff', false);
    dot(6.3, 11.2, 0.45);
    arcLine(5.4, 14.2, 1, 0.5, Math.PI - 0.5, INK, 0.35);
  }
  function mound() {
    ball(10, 17, 7.5, 3, 'b', '#d39a64', 'B');
    ell(7, 15.6, 0.6, 0.45, 'n'); ell(12.4, 16.6, 0.5, 0.4, 'n'); ell(10, 14.6, 0.5, 0.4, 'S', false);
    stroke([[14, 14.4], [14.6, 12.4]], 'g', 0.4); stroke([[14.4, 14.4], [15.6, 12.8]], 'g', 0.4);
    stroke([[5, 15.4], [4.4, 13.4]], 'g', 0.4);
  }
  function raupe() {
    const segs = [[16.6, 14.2, 2.2, 'g'], [13.6, 13.6, 2.5, 'l'], [10.4, 13.2, 2.7, 'g'], [7.4, 13, 2.6, 'l']];
    segs.forEach(([x, y, r]) => ell(x, y + r + 0.2, 0.45, 0.45, 'E'));
    segs.forEach(([x, y, r, c]) => ball(x, y, r, r, c, 'L', 'G'));
    stroke([[3.2, 8], [2.2, 4.2]], INK, 0.35); stroke([[5.8, 8], [7, 4.2]], INK, 0.35);
    ball(2.1, 3.7, 1, 1, 'y', '#fff3a0', 'Y'); ball(7.2, 3.7, 1, 1, 'y', '#fff3a0', 'Y');
    ball(4.4, 11, 3.6, 3.6, 'r', '#ff9aa8', 'R');
    eye(3.6, 10, 1.3, -0.6, 0);
    arcLine(3.4, 12.2, 1.1, 0.4, Math.PI - 0.5, INK, 0.35);
    blush(5.8, 12.4, 0.8);
  }
  function schmetterling() {
    ball(5.5, 7.5, 4.2, 4.8, 'p', '#ffd0e3', '#e86c9e', true, -0.2); ball(14.5, 7.5, 4.2, 4.8, 'p', '#ffd0e3', '#e86c9e', true, 0.2);
    ball(6.5, 14, 3.4, 3, 'v', '#f2e1ff', '#b07fd6'); ball(13.5, 14, 3.4, 3, 'v', '#f2e1ff', '#b07fd6');
    ell(5, 7, 1.5, 1.5, 'y'); ell(15, 7, 1.5, 1.5, 'y'); ell(7, 14, 1, 1, '#ffffff'); ell(13, 14, 1, 1, '#ffffff');
    ball(10, 11, 1.3, 6, 'd', '#6a6f7c', INK);
    X.beginPath(); X.moveTo(9.4, 5.4); X.quadraticCurveTo(8, 2.5, 6.6, 1.6); X.moveTo(10.6, 5.4); X.quadraticCurveTo(12, 2.5, 13.4, 1.6);
    X.lineWidth = 0.35; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke();
    dot(9.4, 6.6, 0.35, '#ffffff'); dot(10.6, 6.6, 0.35, '#ffffff');
  }
  function waschbaer() {
    X.save(); X.beginPath(); X.ellipse(16.4, 10.4, 1.9, 4.6, 0.25, 0, Math.PI * 2);
    fillStroke(grad(16.4, 10.4, 4.6, 'n', '#e3e6ee', 'N'));
    X.clip(); [7.6, 10.4, 13.2].forEach((y) => { X.fillStyle = col('d'); X.fillRect(13, y, 7, 1.2); }); X.restore();
    ball(12, 13.6, 5.6, 4, 'n', '#e3e6ee', 'N');
    ball(8.5, 17.4, 2, 1, 'd'); ball(14, 17.4, 2, 1, 'd');
    ball(3.8, 5.6, 1.5, 1.5, 'd'); ball(8.6, 5.6, 1.5, 1.5, 'd');
    ball(6.2, 9.8, 4.2, 4.1, 'n', '#e3e6ee', 'N');
    ell(4.6, 12, 2.8, 1.7, '#ffffff');
    X.beginPath(); X.roundRect ? X.roundRect(1.8, 7.6, 3.2, 2.2, 0.7) : X.rect(1.8, 7.6, 3.2, 2.2); fillStroke(INK, false);
    X.beginPath(); X.roundRect ? X.roundRect(5.8, 7.6, 3.2, 2.2, 0.7) : X.rect(5.8, 7.6, 3.2, 2.2); fillStroke(INK, false);
    stroke([[4.8, 8.2], [6, 8.2]], INK, 0.4);
    shine(2.8, 8.1, 0.7, 0.3, 0.8, -0.3); shine(6.8, 8.1, 0.7, 0.3, 0.8, -0.3);
    ell(2.1, 11, 0.7, 0.55, INK, false);
    X.beginPath(); X.moveTo(2.8, 12.8); X.quadraticCurveTo(4.3, 14.4, 5.8, 12.8); X.closePath(); fillStroke(col('R'));
    ell(4.4, 13.5, 0.6, 0.4, 'p', false);
  }
  function dachs() {
    ball(19, 21, 11, 7.5, 'n', '#e3e6ee', 'N');
    clipEll(19, 21, 11, 7.5, () => ell(18.6, 25, 6.5, 3, '#eef0f5', false));
    ball(12, 28.4, 3, 1.6, 'd'); ball(25, 28.4, 3, 1.6, 'd');
    arcLine(26, 17, 3.2, Math.PI, 0, 'B', 0.8);
    X.save(); X.beginPath(); X.roundRect ? X.roundRect(21.8, 16.8, 8.4, 6.4, 1) : X.rect(21.8, 16.8, 8.4, 6.4);
    fillStroke(grad(26, 20, 5, 'b', '#d39a64', 'B')); X.clip();
    X.fillStyle = 'rgba(238,59,82,0.75)'; for (let x = 22; x < 31; x += 2) X.fillRect(x, 16.8, 0.9, 7); for (let y = 17.6; y < 23.5; y += 2) X.fillRect(21.8, y, 9, 0.9);
    X.restore();
    ball(4.4, 9.6, 1.9, 1.9, 'd'); ball(14.6, 9.6, 1.9, 1.9, 'd');
    ball(9.5, 15, 7, 7, 'w', '#ffffff', 'W');
    clipEll(9.5, 15, 7, 7, () => { ell(6.6, 12.6, 1.7, 6.2, 'd', false, -0.15); ell(12.4, 12.6, 1.7, 6.2, 'd', false, 0.15); });
    eye(6.4, 14.6, 1, -0.5, 0); eye(12.2, 14.6, 1, -0.5, 0);
    ell(3.8, 18.4, 2, 1.4, INK, false); shine(3.4, 17.9, 0.6, 0.3, 0.7, 0);
    X.beginPath(); X.moveTo(5, 20.4); X.quadraticCurveTo(7.5, 23, 10, 20.4); X.closePath(); fillStroke(col('R'));
    ell(7.5, 21.7, 1, 0.6, 'p', false);
    poly([[5, 9], [5, 4.6], [7, 6.6], [9.5, 3.2], [12, 6.6], [14, 4.6], [14, 9]], grad(9.5, 6, 5, 'y', '#fff3a0', 'Y'));
    ell(9.5, 7.6, 0.7, 0.7, 'r'); ell(6.4, 7.8, 0.5, 0.5, 'c'); ell(12.6, 7.8, 0.5, 0.5, 'c');
  }

  // ---------- Welt 2: Nacht-Garten ----------
  function mondblume() {
    stem(10);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + 0.2;
      ball(10 + Math.cos(a) * 4.5, 7.8 + Math.sin(a) * 4.5, 2.4, 1.4, '#cfdcff', '#ffffff', '#7d93d8', true, a);
    }
    ball(10, 7.8, 3.7, 3.7, '#fff3b0', '#fffbe0', '#e8c64a');
    arcLine(8.6, 7, 0.75, 0.2, Math.PI - 0.2, INK, 0.38); arcLine(11.4, 7, 0.75, 0.2, Math.PI - 0.2, INK, 0.38);
    arcLine(10, 8.6, 1.2, 0.35, Math.PI - 0.35, INK, 0.38);
    blush(7.8, 8.9, 0.75); blush(12.2, 8.9, 0.75);
    poly(starPath(16.4, 2.6, 1.5, 0.6), '#ffe14a', false);
    pot();
  }
  function igel() {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const a = Math.PI * 0.92 + i / 16 * Math.PI * 1.16, r = i % 2 ? 5.6 : 8.4; pts.push([12 + Math.cos(a) * r, 14 + Math.sin(a) * r]); }
    poly(pts, grad(12, 10, 8, '#8a5a32', '#b88452', '#4a2c14'));
    ball(12.4, 14.8, 6.2, 3.8, 'b', '#d39a64', 'B');
    ball(8.4, 18, 1.6, 0.9, 'B'); ball(15.6, 18, 1.6, 0.9, 'B');
    X.beginPath(); X.moveTo(8.4, 11.2); X.quadraticCurveTo(4.4, 11.6, 1.6, 14.6); X.quadraticCurveTo(5, 17.6, 8.8, 16.6); X.closePath();
    fillStroke(grad(6, 14, 4, 's', '#fff0de', 'S'));
    ell(1.7, 14.6, 0.95, 0.85, INK, false);
    dot(5.4, 13.2, 0.55);
    arcLine(3.6, 15.4, 0.9, 0.3, Math.PI - 0.8, INK, 0.33);
    blush(6.6, 15.4, 0.75);
  }
  function igelball() {
    const pts = [];
    for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, r = i % 2 ? 6 : 8.6; pts.push([10 + Math.cos(a) * r, 11 + Math.sin(a) * r]); }
    poly(pts, grad(10, 10, 8, '#8a5a32', '#b88452', '#4a2c14'));
    ball(10, 11, 5.4, 5.4, 'b', '#d39a64', 'B');
    ell(6.6, 12.6, 2, 1.7, 's');
    ell(5, 12.6, 0.7, 0.6, INK, false);
    arcLine(7.6, 10.6, 0.8, Math.PI * 0.15, Math.PI * 0.85, INK, 0.35);
    stroke([[11, 8], [13.4, 9.2]], '#e8b27a', 0.35); stroke([[11.6, 12.4], [14, 12]], '#e8b27a', 0.35);
  }
  function eichhoernchen() {
    X.beginPath(); X.moveTo(11.6, 16.6); X.bezierCurveTo(20.4, 17, 20.6, 6, 16.8, 2.4); X.bezierCurveTo(14, 0.4, 11, 2.6, 13.6, 5.2);
    X.bezierCurveTo(16.4, 8, 15.4, 12, 11, 13.4); X.closePath();
    fillStroke(grad(16, 9, 8, 'o', '#ffc98a', 'O'));
    stroke([[16.6, 4.6], [17.6, 9.6], [15.6, 14.2]], '#ffd9a8', 0.4);
    ball(9.6, 14, 4, 4.3, 'o', '#ffc98a', 'O');
    ell(8.2, 15, 2, 2.9, '#fff3dc', false);
    ball(8.2, 18.2, 2, 0.9, 'O'); ball(12, 18.2, 2, 0.9, 'O');
    poly([[5.6, 6.6], [6.4, 2.6], [8.4, 6]], col('o'));
    ball(6, 9, 3.6, 3.3, 'o', '#ffc98a', 'O');
    ell(4.4, 10.4, 1.8, 1.3, '#fff3dc', false);
    eye(5.6, 8.2, 1.15, -0.5, 0);
    ell(2.6, 9.8, 0.6, 0.5, INK, false);
    blush(6.8, 10.6, 0.7);
    ball(5.4, 13.6, 1.4, 1.6, 'b', '#d39a64', 'B');
    X.beginPath(); X.arc(5.4, 12.6, 1.6, Math.PI, 0); X.closePath(); fillStroke(col('B'));
  }
  function ziege() {
    [[8.6, 14], [11, 14], [14.4, 14], [16.6, 14]].forEach(([x, y]) => { stroke([[x, y], [x, 18.4]], INK, 1.5); stroke([[x, y], [x, 18]], '#f4f0e6', 0.85); });
    ball(12.6, 12.4, 6, 4, '#f4f0e6', '#ffffff', '#c9c0aa');
    ell(18.4, 10.4, 1, 1.4, '#f4f0e6');
    X.beginPath(); X.moveTo(6.8, 6.2); X.quadraticCurveTo(8.6, 1.6, 12.2, 3.4); X.lineWidth = 1.5; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.85; X.strokeStyle = col('n'); X.stroke();
    X.beginPath(); X.moveTo(5.2, 5.8); X.quadraticCurveTo(6.4, 1.8, 9.6, 2.6); X.lineWidth = 1.5; X.strokeStyle = INK; X.stroke(); X.lineWidth = 0.85; X.strokeStyle = col('n'); X.stroke();
    ell(9, 7.6, 2, 0.9, '#f4f0e6', true, 0.4);
    ball(5, 8.6, 3.4, 3.1, '#f4f0e6', '#ffffff', '#c9c0aa');
    poly([[3.4, 11], [5, 11], [4.2, 14.2]], '#e8e0cc');
    ell(2, 9.6, 1.4, 1.1, '#ffc2d6');
    dot(1.6, 9.4, 0.3);
    eye(4.8, 7.6, 1.1, -0.5, 0);
  }
  function baer() {
    ball(19, 21, 11, 8, 'b', '#c98a52', 'B');
    clipEll(19, 21, 11, 8, () => ell(17, 25, 6.5, 3.4, '#e6b884', false));
    ball(12, 28.4, 3.2, 1.7, 'B'); ball(25.4, 28.4, 3.2, 1.7, 'B');
    // Honigtopf
    X.beginPath(); X.moveTo(22.4, 15.6); X.quadraticCurveTo(21, 23.4, 26, 23.6); X.quadraticCurveTo(31, 23.4, 29.6, 15.6); X.closePath();
    fillStroke(grad(26, 19, 5, 'o', '#ffd08a', 'O'));
    ell(26, 15.6, 3.8, 1.1, '#ffd93b');
    stroke([[22.6, 18], [29.4, 18]], 'B', 0.5);
    X.beginPath(); X.moveTo(24, 15.6); X.quadraticCurveTo(23.6, 17.4, 24.4, 18.6); X.quadraticCurveTo(25, 17, 25.2, 15.6); fillStroke('#ffd93b', false);
    ball(23, 20, 2, 1.6, 'b', '#c98a52', 'B');
    // Kopf
    ball(4.4, 8.4, 2.4, 2.4, 'b', '#c98a52', 'B'); ball(14.8, 8.4, 2.4, 2.4, 'b', '#c98a52', 'B');
    ell(4.4, 8.4, 1.2, 1.2, '#e6b884', false); ell(14.8, 8.4, 1.2, 1.2, '#e6b884', false);
    ball(9.6, 15, 7.2, 6.8, 'b', '#c98a52', 'B');
    ell(7.2, 18.2, 3.6, 2.7, '#e6b884');
    ell(5.2, 16.8, 1.5, 1.1, INK, false); shine(4.8, 16.4, 0.5, 0.25, 0.7, 0);
    eye(7, 13, 1.05, -0.5, 0); eye(12, 13, 1.05, -0.5, 0);
    X.beginPath(); X.moveTo(5.4, 19.2); X.quadraticCurveTo(7.4, 21.2, 9.4, 19.2); X.closePath(); fillStroke(col('R'));
    ell(9.8, 20.4, 0.6, 0.9, '#ffd93b', false);
    blush(12.6, 17.6, 1.2);
    // Schlafmütze
    X.beginPath(); X.moveTo(3.4, 10.6); X.quadraticCurveTo(9, 3.6, 16, 10.2); X.quadraticCurveTo(20, 6, 22.6, 9.6); X.quadraticCurveTo(17, 2, 9.4, 4.4); X.quadraticCurveTo(4.6, 6, 3.4, 10.6); X.closePath();
    fillStroke(grad(12, 7, 8, 'C', '#8fd0ff', '#1d5fae'));
    poly(starPath(8.4, 6.6, 1, 0.42), '#ffe14a', false); poly(starPath(13.6, 6, 0.8, 0.34), '#ffe14a', false);
    ball(22.8, 9.8, 1.7, 1.7, 'w', '#ffffff', '#d8dce8');
    X.beginPath(); X.roundRect ? X.roundRect(2.8, 9.6, 13.8, 2, 1) : X.rect(2.8, 9.6, 13.8, 2); fillStroke('#ffffff');
  }

  // ---------- Welt 3: Eiswelt ----------
  function frostblume() {
    stem(10);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3 - Math.PI / 2, cx = 10, cy = 7.8;
      const tip = [cx + Math.cos(a) * 8, cy + Math.sin(a) * 8], l = [cx + Math.cos(a - 0.45) * 4.4, cy + Math.sin(a - 0.45) * 4.4], r = [cx + Math.cos(a + 0.45) * 4.4, cy + Math.sin(a + 0.45) * 4.4];
      poly([[cx, cy], l, tip, r], grad(cx, cy, 8, '#8fd6ff', '#e8f8ff', '#3c8fd0'));
    }
    ball(10, 7.8, 3.6, 3.6, '#e8f8ff', '#ffffff', '#8fc8ec');
    dot(8.7, 7, 0.5); dot(11.3, 7, 0.5);
    ell(10, 9.1, 0.8, 0.55, '#5aa6dc', false);
    blush(7.8, 8.8, 0.7); blush(12.2, 8.8, 0.7);
    pot();
  }
  function pinguin() {
    ell(8, 18.6, 2, 0.8, 'o'); ell(12.6, 18.6, 2, 0.8, 'o');
    ball(15.6, 12.6, 1.6, 3.8, '#2b3550', '#56658a', '#151b2c', true, 0.4);
    ball(10.6, 11.8, 5.6, 7, '#2b3550', '#56658a', '#151b2c');
    ell(9.4, 13.2, 3.7, 5.2, '#ffffff', false);
    X.beginPath(); X.moveTo(5.6, 10.4); X.quadraticCurveTo(10.6, 12.4, 15.8, 10.2); X.lineWidth = 1.3; X.strokeStyle = col('r'); X.lineCap = 'round'; X.stroke();
    poly([[13.4, 10.6], [15.4, 10.8], [15, 14.2], [13.4, 13.4]], col('r'));
    eye(7.4, 6.6, 1.15, -0.5, 0); eye(10.4, 6.6, 1.15, -0.5, 0);
    poly([[4.2, 8.6], [6.6, 7.8], [6.8, 9.4]], col('o'));
    blush(6.4, 9.4, 0.7);
  }
  function pinguin2() {
    ball(19, 12.6, 1.6, 1, 'o', '#ffd08a', 'O', true, -0.4); ball(19.2, 14.6, 1.6, 1, 'o', '#ffd08a', 'O', true, 0.3);
    ball(11.6, 15, 7.6, 3.6, '#2b3550', '#56658a', '#151b2c');
    ell(10.6, 16.6, 6.2, 1.8, '#ffffff', false);
    ball(14, 12.4, 3, 1.1, '#2b3550', '#56658a', '#151b2c', true, -0.25);
    ball(4.6, 13, 3.4, 3.2, '#2b3550', '#56658a', '#151b2c');
    ell(4.2, 14, 2.2, 1.6, '#ffffff', false);
    eye(3.6, 12, 1, -0.6, 0); eye(6, 12, 1, -0.6, 0);
    poly([[-0.2, 13.4], [2.2, 12.8], [2.2, 14.4]], col('o'));
    X.beginPath(); X.moveTo(5.6, 10.6); X.quadraticCurveTo(7.8, 9.6, 9.4, 11.6); X.lineWidth = 1.1; X.strokeStyle = col('r'); X.lineCap = 'round'; X.stroke();
    stroke([[16, 18.6], [19.6, 18.6]], '#bfe6ff', 0.4); stroke([[13, 19.4], [18, 19.4]], '#bfe6ff', 0.4);
  }
  function robbe(withBall) {
    ball(18.6, 17, 2, 1, '#8c97a8', '#b8c2d0', '#5e6878', true, 0.5);
    ball(12.4, 15.2, 7, 3.6, '#8c97a8', '#b8c2d0', '#5e6878');
    clipEll(12.4, 15.2, 7, 3.6, () => ell(11, 17.6, 5.6, 1.8, '#c6cfdb', false));
    ell(10.6, 18.2, 2.2, 0.9, '#6e7888', true, 0.2);
    ball(6, 10.4, 3.8, 3.6, '#8c97a8', '#b8c2d0', '#5e6878');
    eye(4.8, 9.4, 1.25, -0.4, -0.2); eye(7.8, 9.4, 1.25, -0.4, -0.2);
    ell(4.4, 11.8, 1.6, 1.1, '#c6cfdb');
    ell(3.8, 11.2, 0.6, 0.45, INK, false);
    stroke([[3, 12], [0.6, 11.4]], INK, 0.22); stroke([[3, 12.4], [0.6, 12.8]], INK, 0.22);
    blush(6.8, 12, 0.7);
    if (withBall) {
      ball(4.2, 4, 2.7, 2.7, 'r', '#ff9aa8', 'R');
      clipEll(4.2, 4, 2.7, 2.7, () => { X.fillStyle = '#ffffff'; X.fillRect(3.4, 1, 1.6, 6); X.fillStyle = col('y'); X.fillRect(1, 3.4, 7, 1.4); });
      shine(3.2, 2.8, 0.7, 0.4, 0.7);
    }
  }
  function eisbaerkind() {
    ball(12.4, 13.6, 6.4, 4.4, '#f6fbff', '#ffffff', '#c3d4e4');
    ball(8.6, 18, 2, 1, '#dbe6f0'); ball(15.4, 18, 2, 1, '#dbe6f0');
    ball(3.4, 5.4, 1.5, 1.5, '#f6fbff', '#ffffff', '#c3d4e4'); ball(8.8, 5.4, 1.5, 1.5, '#f6fbff', '#ffffff', '#c3d4e4');
    ball(6, 9.6, 4.3, 4, '#f6fbff', '#ffffff', '#c3d4e4');
    ell(4.4, 11.6, 2.2, 1.6, '#ffffff');
    ell(3, 11, 0.8, 0.6, INK, false);
    eye(5, 8.8, 1, -0.5, 0); eye(8, 8.8, 1, -0.5, 0);
    arcLine(4.2, 12, 0.8, 0.4, Math.PI - 0.4, INK, 0.33);
    blush(7.8, 11.4, 0.8);
    X.beginPath(); X.moveTo(2.2, 13.4); X.quadraticCurveTo(6.6, 15.6, 10.4, 12.8); X.lineWidth = 1.3; X.strokeStyle = col('C'); X.lineCap = 'round'; X.stroke();
    poly([[8.6, 13.4], [10.4, 13.2], [10.8, 16.6], [9, 16.2]], col('C'));
  }
  function eisbaer() {
    ball(19, 21, 11.2, 8, '#f6fbff', '#ffffff', '#c3d4e4');
    clipEll(19, 21, 11.2, 8, () => ell(18, 25.4, 7, 3, '#e3edf6', false));
    ball(12, 28.4, 3.2, 1.7, '#dbe6f0'); ball(25.6, 28.4, 3.2, 1.7, '#dbe6f0');
    ball(4.4, 8.6, 2.4, 2.4, '#f6fbff', '#ffffff', '#c3d4e4'); ball(14.8, 8.6, 2.4, 2.4, '#f6fbff', '#ffffff', '#c3d4e4');
    ell(4.4, 8.6, 1.2, 1.2, '#ffd0e3', false); ell(14.8, 8.6, 1.2, 1.2, '#ffd0e3', false);
    ball(9.6, 15, 7.2, 6.8, '#f6fbff', '#ffffff', '#c3d4e4');
    ell(7.2, 18.2, 3.6, 2.7, '#ffffff');
    ell(5.2, 16.8, 1.5, 1.1, INK, false); shine(4.8, 16.4, 0.5, 0.25, 0.7, 0);
    eye(7, 13, 1.05, -0.5, 0); eye(12, 13, 1.05, -0.5, 0);
    X.beginPath(); X.moveTo(5.4, 19.2); X.quadraticCurveTo(7.4, 21.2, 9.4, 19.2); X.closePath(); fillStroke(col('R'));
    blush(12.6, 17.6, 1.2);
    // Schal
    X.beginPath(); X.moveTo(4, 21.6); X.quadraticCurveTo(10, 24.6, 16.6, 20.4); X.lineWidth = 2.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 1.9; X.strokeStyle = col('C'); X.stroke();
    poly([[14, 21.4], [16.6, 21], [17.6, 26.2], [15, 26]], col('C'));
    stroke([[14.6, 23.4], [17, 23.2]], '#ffffff', 0.4);
    // Eiskrone
    poly([[5, 9], [5.4, 3.4], [7.2, 6.4], [9.6, 2], [12, 6.4], [13.8, 3.4], [14.2, 9]], grad(9.6, 6, 5, '#bfe6ff', '#ffffff', '#5aa6dc'));
    shine(7.4, 6.6, 0.6, 1.2, 0.7, 0.3);
  }

  // ---------- Welt 4: Strandwelt ----------
  function kokoskanone(fire) {
    stem(10);
    leaf(7, 6, 5, -2.2, 'G'); leaf(7, 6, 5.4, -1.5); leaf(7, 6, 5, -0.9, 'G');
    X.beginPath(); X.roundRect ? X.roundRect(3.4, 6.4, 13, 5.6, 2.2) : X.rect(3.4, 6.4, 13, 5.6);
    fillStroke(grad(9, 8, 7, 'b', '#d39a64', 'B'));
    [7, 11].forEach((x) => stroke([[x, 6.6], [x, 11.8]], 'B', 0.5));
    ell(16.6, 9.2, 1.5, 3.2, 'B'); ell(16.8, 9.2, 0.8, 2, '#3a2412', false);
    if (fire) { ell(19, 9.2, 1.6, 1.6, '#fff3c4', false); ell(18.6, 9.2, 1, 1, '#ffd93b', false); }
    eye(6.4, 9, 1, 0.4, 0); eye(9.4, 9, 1, 0.4, 0);
    pot();
  }
  function krabbe() {
    [[5.6, 15], [7.4, 16.4], [12.6, 16.4], [14.4, 15]].forEach(([x, y]) => stroke([[x, y], [x + (x < 10 ? -2.4 : 2.4), y + 2.6]], 'R', 0.9));
    stroke([[6, 11], [3.6, 8.6]], 'R', 1); stroke([[14, 11], [16.4, 8.6]], 'R', 1);
    const claw = (x, y, f) => { ball(x, y, 2.4, 2.1, 'r', '#ff9aa8', 'R', true, f * 0.3); poly([[x + f * 0.6, y - 0.6], [x + f * 3, y - 2.2], [x + f * 1.4, y + 0.2]], '#ffd0d6'); };
    claw(3, 7.6, -1); claw(17, 7.6, 1);
    ball(10, 13, 6.4, 4, 'r', '#ff9aa8', 'R');
    stroke([[8.4, 9.6], [7.8, 6]], INK, 0.4); stroke([[11.6, 9.6], [12.2, 6]], INK, 0.4);
    eye(7.8, 5.6, 1.15, -0.4, 0); eye(12.2, 5.6, 1.15, -0.4, 0);
    arcLine(10, 13.2, 1.6, 0.3, Math.PI - 0.3, INK, 0.4);
    blush(6.6, 13.6, 0.8); blush(13.4, 13.6, 0.8);
  }
  function moewe(fly) {
    if (fly) {
      X.beginPath(); X.moveTo(9, 10); X.quadraticCurveTo(12, 2, 18, 1.4); X.quadraticCurveTo(15, 6, 13, 10.4); X.closePath(); fillStroke(grad(13, 6, 6, '#c9d0da', '#ffffff', '#8c97a8'));
      poly([[16.6, 1.6], [18, 1.4], [17.2, 3]], INK, false);
    } else {
      [[10, 15], [12.4, 15]].forEach(([x, y]) => stroke([[x, y], [x, 18.6]], 'o', 0.6));
    }
    ball(17.4, 11.2, 2.6, 1.2, 'w', '#ffffff', '#c9d0da', true, 0.3);
    ball(11, 11.4, 6, fly ? 3 : 4, 'w', '#ffffff', '#c9d0da');
    if (!fly) ell(12.4, 11.4, 3.6, 2.2, '#c9d0da', true, 0.15);
    else { X.beginPath(); X.moveTo(9.6, 11); X.quadraticCurveTo(12, 15.6, 16, 16.4); X.quadraticCurveTo(13.6, 12.6, 12.6, 11); X.closePath(); fillStroke(grad(13, 13, 5, '#c9d0da', '#ffffff', '#8c97a8')); }
    ball(5.4, 8, 3, 2.8, 'w', '#ffffff', '#c9d0da');
    poly([[0.6, 8.8], [3, 7.8], [3, 9.6]], col('y'));
    ell(1.6, 9, 0.35, 0.3, 'r', false);
    eye(5, 7.2, 1, -0.5, 0);
    blush(6.4, 9.2, 0.6);
  }
  function schildkroete() {
    ball(5.6, 17.6, 1.8, 1.1, '#b9e07a', '#e4f7b8', '#7aa840'); ball(16.6, 17.6, 1.8, 1.1, '#b9e07a', '#e4f7b8', '#7aa840');
    ball(19.2, 15, 1.4, 0.8, '#b9e07a', '#e4f7b8', '#7aa840');
    X.beginPath(); X.moveTo(3.4, 15.6); X.bezierCurveTo(4, 5.2, 18.6, 5.2, 19, 15.6); X.closePath();
    fillStroke(grad(11, 11, 8, 'g', 'L', 'G'));
    X.save(); X.clip();
    [[11.2, 10], [7, 12.6], [15.4, 12.6]].forEach(([x, y]) => { const pts = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; pts.push([x + Math.cos(a) * 2.2, y + Math.sin(a) * 2]); } stroke(pts, 'G', 0.4, true); });
    shine(8, 8.4, 1.6, 0.7, 0.45);
    X.restore();
    X.beginPath(); X.roundRect ? X.roundRect(3, 14.6, 16.4, 2, 1) : X.rect(3, 14.6, 16.4, 2); fillStroke(col('y'));
    ball(3, 12.6, 2.8, 2.5, '#b9e07a', '#e4f7b8', '#7aa840');
    eye(2.4, 11.6, 0.95, -0.5, 0);
    arcLine(1.8, 13.4, 0.8, 0.3, Math.PI - 0.6, INK, 0.33);
    blush(3.8, 13.6, 0.6);
  }
  function pirat() {
    // Kanone
    ball(7.4, 28.4, 2.4, 2.4, 'b', '#d39a64', 'B'); ell(7.4, 28.4, 0.8, 0.8, 'B', false);
    X.save(); X.translate(7, 24.6); X.rotate(-0.12);
    X.beginPath(); X.roundRect ? X.roundRect(-6, -2.4, 11, 4.8, 2) : X.rect(-6, -2.4, 11, 4.8); fillStroke(grad(0, -1, 6, '#5a6070', '#9aa2b2', '#2a2e38'));
    ell(-6, 0, 1, 2.6, '#3a3f4c'); ell(-6.2, 0, 0.5, 1.5, INK, false);
    X.restore();
    // Beine und Bauch
    ball(16.4, 29.2, 2.6, 1.6, '#3a2412'); ball(23.4, 29.2, 2.6, 1.6, '#3a2412');
    X.save(); X.beginPath(); X.ellipse(20, 22.4, 7, 6.6, 0, 0, Math.PI * 2); fillStroke('#ffffff'); X.clip();
    X.fillStyle = col('r'); for (let y = 16.4; y < 30; y += 2.6) X.fillRect(12, y, 16, 1.3);
    X.restore();
    X.beginPath(); X.roundRect ? X.roundRect(13.2, 24.4, 13.6, 2, 0.8) : X.rect(13.2, 24.4, 13.6, 2); fillStroke(col('B'));
    X.beginPath(); X.roundRect ? X.roundRect(18.6, 24, 2.8, 2.8, 0.5) : X.rect(18.6, 24, 2.8, 2.8); fillStroke(col('y'));
    ball(13.2, 21.4, 2, 3, 's', '#fff0de', 'S', true, 0.4);
    // Kopf
    ball(19.6, 11.8, 6, 5.8, 's', '#fff0de', 'S');
    X.beginPath(); X.moveTo(13.8, 12.4); X.quadraticCurveTo(14.2, 19.6, 19.6, 19.4); X.quadraticCurveTo(25.2, 19.6, 25.4, 12.4); X.quadraticCurveTo(19.6, 15.6, 13.8, 12.4); X.closePath();
    fillStroke(grad(19.6, 16, 6, 'b', '#c98a52', 'B'));
    X.beginPath(); X.moveTo(17, 15.4); X.quadraticCurveTo(18.6, 17.2, 20.6, 15.6); X.closePath(); fillStroke(col('R'));
    ell(15.4, 12.2, 1.4, 1.2, '#f4b48c');
    eye(17, 10, 1.1, -0.5, 0);
    stroke([[19, 8.4], [25.6, 6.6]], INK, 0.4); ell(21.6, 10, 1.6, 1.4, INK, false);
    blush(16.2, 13.4, 0.8);
    // Hut
    X.beginPath(); X.moveTo(11.6, 7.4); X.quadraticCurveTo(19.6, 3.4, 27.6, 7.4); X.quadraticCurveTo(25.6, 1, 19.6, 0.8); X.quadraticCurveTo(13.6, 1, 11.6, 7.4); X.closePath();
    fillStroke(grad(19.6, 4, 8, '#2b3550', '#56658a', '#151b2c'));
    stroke([[12.6, 6.6], [19.6, 3.8], [26.6, 6.6]], 'y', 0.45);
    X.beginPath(); X.moveTo(18.2, 2.4); X.quadraticCurveTo(19.6, 2, 21, 2.4); X.quadraticCurveTo(20.2, 5, 19.6, 5.6); X.quadraticCurveTo(19, 5, 18.2, 2.4); fillStroke(col('o'));
    // Papagei
    ball(28.4, 12.4, 1, 2.8, '#2f86e0', '#8fd0ff', '#1d5fae', true, 0.3);
    ball(27, 10.6, 2, 2.6, '#46c03f', '#a3e86a', '#2f6f22');
    ball(26.6, 7.6, 1.6, 1.6, '#46c03f', '#a3e86a', '#2f6f22');
    poly([[24.6, 7.8], [25.4, 6.8], [25.6, 8.6]], col('y'));
    dot(26.4, 7.2, 0.35);
  }

  // ---------- Welt 5: Unterwasser ----------
  function perlmuschel() {
    // untere Schale
    X.beginPath(); X.moveTo(2.4, 13); X.quadraticCurveTo(10, 21, 17.6, 13); X.closePath();
    fillStroke(grad(10, 14, 8, '#ffb3cf', '#ffe3ee', '#d76c9a'));
    ball(10, 12.4, 2.6, 2.6, '#ffffff', '#ffffff', '#cfd6ee');
    shine(9.2, 11.6, 0.8, 0.5, 0.9);
    // obere Schale (offen)
    X.beginPath(); X.moveTo(2.4, 12.4); X.quadraticCurveTo(3, 2.4, 10, 2.2); X.quadraticCurveTo(17, 2.4, 17.6, 12.4); X.quadraticCurveTo(10, 8.4, 2.4, 12.4); X.closePath();
    fillStroke(grad(10, 6, 8, '#ffb3cf', '#ffe3ee', '#d76c9a'));
    X.save(); X.clip(); [5, 7.6, 10, 12.4, 15].forEach((x) => stroke([[10, 11], [x, 2]], '#e88ab2', 0.35)); X.restore();
    eye(7.6, 6.6, 1, 0, 0.3); eye(12.4, 6.6, 1, 0, 0.3);
    arcLine(10, 8, 1, 0.3, Math.PI - 0.3, INK, 0.35);
    blush(5.6, 8.4, 0.7); blush(14.4, 8.4, 0.7);
    ball(10, 18.6, 7.4, 1.1, '#e8d8a8', '#fff6d8', '#c9b07a');
  }
  function seestern(throwing) {
    stem(10);
    const r = throwing ? 0.5 : 0;
    X.save(); X.translate(10, 7.6); X.rotate(r); X.translate(-10, -7.6);
    poly(starPath(10, 7.8, 7.4, 3.4), grad(10, 7.6, 7, 'o', '#ffd08a', 'O'));
    [[10, 2.4], [15, 6], [13.4, 12], [6.6, 12], [5, 6]].forEach(([x, y]) => ell(x, y, 0.45, 0.45, '#fff0d0', false));
    X.restore();
    dot(8.8, 7.2, 0.5); dot(11.2, 7.2, 0.5);
    arcLine(10, 8.4, 1.1, 0.3, Math.PI - 0.3, INK, 0.35);
    blush(7.6, 8.8, 0.6); blush(12.4, 8.8, 0.6);
    pot();
  }
  function tintenfisch() {
    [12.6, 14, 15.4].forEach((y, i) => { X.beginPath(); X.moveTo(13, y - 1); X.bezierCurveTo(16, y - 2 + i, 17, y + 1.6, 19.4, y); X.lineWidth = 1.5; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.8; X.strokeStyle = '#d98ee8'; X.stroke(); });
    poly([[8, 9.2], [10, 5.2], [11.6, 9.6]], '#b65fcf');
    poly([[8, 17.8], [10, 21], [11.6, 17.4]], '#b65fcf');
    X.beginPath(); X.moveTo(1.4, 13.6); X.quadraticCurveTo(4.2, 8.6, 10, 9); X.quadraticCurveTo(15, 10, 14.6, 13.6); X.quadraticCurveTo(15, 17.2, 10, 18.2); X.quadraticCurveTo(4.2, 18.6, 1.4, 13.6); X.closePath();
    fillStroke(grad(8, 12.6, 7, '#c77ddf', '#efc4fa', '#8a3fae'));
    ell(5, 15, 0.8, 0.6, '#efc4fa', false); ell(8.4, 16.4, 0.6, 0.5, '#efc4fa', false);
    eye(6.4, 12.2, 1.4, -0.4, 0); eye(10, 12.2, 1.4, -0.4, 0);
    X.beginPath(); X.ellipse(3, 14.6, 0.8, 0.6, 0, 0, Math.PI * 2); fillStroke(INK, false);
    blush(8.4, 14.6, 0.8);
  }
  function leuchtfisch() {
    X.beginPath(); X.moveTo(5.4, 6.6); X.quadraticCurveTo(4, 2, 2.6, 3.4); X.lineWidth = 0.9; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.45; X.strokeStyle = '#7f8fd6'; X.stroke();
    const gl = X.createRadialGradient(2.6, 3.4, 0, 2.6, 3.4, 2.4); gl.addColorStop(0, 'rgba(255,250,170,0.95)'); gl.addColorStop(1, 'rgba(255,250,170,0)');
    X.fillStyle = gl; X.beginPath(); X.arc(2.6, 3.4, 2.4, 0, Math.PI * 2); X.fill();
    ball(2.6, 3.4, 1.2, 1.2, '#fff6a0', '#ffffff', '#ffd93b');
    poly([[15.4, 12], [19.6, 7.6], [19.2, 16.6]], grad(17, 12, 4, '#4a5fc4', '#8fa2f0', '#2a3880'));
    poly([[8.4, 6.6], [11, 4], [12.6, 7.4]], '#4a5fc4');
    ball(9, 12, 7, 5.8, '#4a5fc4', '#8fa2f0', '#2a3880');
    [[11.6, 10.4], [13, 13.6], [10, 15.6]].forEach(([x, y]) => ell(x, y, 0.6, 0.6, '#b6ffef', false));
    eye(6.2, 10.4, 1.7, -0.4, 0);
    X.beginPath(); X.moveTo(2.2, 13.2); X.quadraticCurveTo(4.4, 15.6, 7, 13.6); X.closePath(); fillStroke('#ffffff');
    poly([[3, 13.4], [3.6, 14.4], [4.2, 13.6]], '#ffffff', false);
    blush(8, 13.8, 0.8);
  }
  function kugelfisch(puff) {
    const r = puff ? 7.6 : 5.4, cy = puff ? 11 : 12.6;
    poly([[10 + r - 0.6, cy], [19.6, cy - 3.4], [19.4, cy + 3.4]], grad(17, cy, 3, 'y', '#fff3a0', 'Y'));
    if (puff) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; poly([[9 + Math.cos(a - 0.12) * r, cy + Math.sin(a - 0.12) * r], [9 + Math.cos(a) * (r + 1.8), cy + Math.sin(a) * (r + 1.8)], [9 + Math.cos(a + 0.12) * r, cy + Math.sin(a + 0.12) * r]], '#e8c64a'); }
    ball(9, cy, r, r, 'y', '#fff3a0', 'Y');
    clipEll(9, cy, r, r, () => ell(9, cy + r * 0.6, r * 0.9, r * 0.5, '#fff8d8', false));
    [[7, cy - r * 0.5], [11.4, cy - r * 0.3], [12, cy + 1]].forEach(([x, y]) => ell(x, y, 0.6, 0.6, '#d9a830', false));
    eye(6.4 - (puff ? 1 : 0), cy - 1.6, puff ? 1.7 : 1.3, -0.3, 0);
    if (puff) { ell(3, cy + 1.6, 1.2, 1, '#ff8fa0'); }
    else arcLine(4.6, cy + 1.2, 0.9, 0.3, Math.PI - 0.6, INK, 0.33);
    blush(8, cy + 1.6, 0.8);
  }
  function krake() {
    const arm = (x0, y0, x1, y1, cx, cy) => {
      X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo(cx, cy, x1, y1);
      X.lineWidth = 3.4; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 2.4; X.strokeStyle = '#e8628a'; X.stroke();
    };
    arm(14, 21, 4, 29, 6, 22); arm(16, 22, 10, 30.4, 14, 28); arm(19, 22, 17, 30.6, 20, 28); arm(22, 22, 24, 30.4, 25, 26);
    arm(24, 21, 30.6, 28, 30, 21); arm(25, 19, 31, 22, 30, 16); arm(13, 20, 2, 24, 4, 18);
    [[5, 27.6], [11, 29.4], [17.6, 29.6], [24, 29.4], [29.6, 26.6]].forEach(([x, y]) => ell(x, y, 0.5, 0.5, '#ffd0dc', false));
    ball(18, 13, 9.4, 9.6, '#e8628a', '#ffb3c6', '#a8325c');
    clipEll(18, 13, 9.4, 9.6, () => { ell(22, 8, 1.4, 1.2, '#ffb3c6', false); ell(24.4, 12.6, 1, 0.9, '#ffb3c6', false); ell(13, 6.6, 1, 0.8, '#ffb3c6', false); shine(14, 7, 2.4, 1, 0.4); });
    eye(13.6, 14, 1.8, -0.5, 0); eye(19.2, 14, 1.8, -0.5, 0);
    X.beginPath(); X.moveTo(13, 18.6); X.quadraticCurveTo(16.4, 21, 19.6, 18.6); X.closePath(); fillStroke(col('R'));
    blush(11.4, 17.4, 1.1); blush(21.6, 17.4, 1.1);
    // Muschel-Krone
    [[13.4, 3.6, -0.4], [18, 2.4, 0], [22.6, 3.6, 0.4]].forEach(([x, y, a]) => {
      X.save(); X.translate(x, y); X.rotate(a);
      X.beginPath(); X.moveTo(-1.9, 1.4); X.quadraticCurveTo(-2, -2.2, 0, -2.4); X.quadraticCurveTo(2, -2.2, 1.9, 1.4); X.closePath();
      fillStroke(grad(0, -0.5, 2.4, '#fff3dc', '#ffffff', '#e2c08c'));
      stroke([[0, 1.2], [0, -2]], '#e2c08c', 0.3);
      X.restore();
    });
    ball(18, 1, 0.9, 0.9, '#ffffff', '#ffffff', '#cfd6ee');
  }

  // ---------- Welt 6: Lava ----------
  function flame(cx, cy, len, ang, c1, c2) {
    X.save(); X.translate(cx, cy); X.rotate(ang);
    X.beginPath(); X.moveTo(0, -len * 0.32); X.quadraticCurveTo(len * 0.6, -len * 0.4, len, 0); X.quadraticCurveTo(len * 0.6, len * 0.4, 0, len * 0.32); X.closePath();
    const g = X.createLinearGradient(0, 0, len, 0); g.addColorStop(0, c1); g.addColorStop(1, c2);
    fillStroke(g);
    X.restore();
  }
  function glutblume() {
    stem(10);
    for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9 - Math.PI / 2; flame(10 + Math.cos(a) * 2.6, 7.8 + Math.sin(a) * 2.6, 4.2, a, '#ff9a1f', '#ee3b52'); }
    ball(10, 7.8, 3.6, 3.6, 'y', '#fff6c0', 'o');
    dot(8.7, 7, 0.5); dot(11.3, 7, 0.5);
    arcLine(10, 8.2, 1.5, 0.3, Math.PI - 0.3, INK, 0.4);
    blush(7.7, 8.8, 0.7); blush(12.3, 8.8, 0.7);
    pot();
  }
  function spritzlilie(spray) {
    stem(10);
    // Blütenkelch, Öffnung nach rechts
    poly([[6, 4.4], [9.4, 6.2], [8.4, 9]], grad(8, 6, 3, 'c', '#d8f8ff', 'C'));
    poly([[6.4, 12.4], [9.4, 9.8], [8.6, 7.4]], grad(8, 10, 3, 'c', '#d8f8ff', 'C'));
    ball(10, 8.2, 4.4, 4, 'c', '#d8f8ff', 'C');
    X.beginPath(); X.moveTo(13, 5.4); X.quadraticCurveTo(17.4, 4.4, 17.6, 2.6); X.quadraticCurveTo(16.6, 7, 13.6, 8.2); X.closePath(); fillStroke(grad(15, 5, 3, 'c', '#ffffff', 'C'));
    X.beginPath(); X.moveTo(13, 11); X.quadraticCurveTo(17.4, 12, 17.6, 13.8); X.quadraticCurveTo(16.6, 9.4, 13.6, 8.2); X.closePath(); fillStroke(grad(15, 11, 3, 'c', '#ffffff', 'C'));
    ell(14.2, 8.2, 1.4, 1.8, '#1f5fa0');
    eye(8.4, 7.2, 1.3, 0.4, 0); eye(11.2, 7.2, 1.3, 0.4, 0);
    arcLine(9.8, 9.6, 1, 0.3, Math.PI - 0.3, INK, 0.35);
    blush(7.4, 9.4, 0.6);
    if (spray) [[17.6, 8.2, 1], [19, 6.8, 0.7], [19, 9.6, 0.7]].forEach(([x, y, r]) => ball(x, y, r, r, '#8fdcff', '#ffffff', '#3a9be0'));
    pot();
  }
  function salamander() {
    X.beginPath(); X.moveTo(13, 14.6); X.bezierCurveTo(17, 15.6, 19.6, 13.6, 19.2, 10.6);
    X.lineWidth = 2.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 1.7; X.strokeStyle = '#f0562e'; X.stroke();
    [[6, 17.4], [10, 17.6], [13, 17.4]].forEach(([x, y]) => ball(x, y, 1.3, 1, '#f0562e', '#ff9a6a', '#b52f18'));
    ball(10, 14.4, 5.8, 3, '#f0562e', '#ff9a6a', '#b52f18');
    ball(5, 12.6, 3.6, 3.1, '#f0562e', '#ff9a6a', '#b52f18');
    [[9, 12.6], [12.4, 13.4], [10.6, 15.6], [16.8, 14.4]].forEach(([x, y]) => ell(x, y, 0.8, 0.6, 'y', false));
    eye(3.8, 11.4, 1.3, -0.5, 0); eye(6.4, 11.2, 1.2, -0.5, 0);
    arcLine(3.4, 13.4, 1, 0.3, Math.PI - 0.5, INK, 0.33);
    blush(6, 13.6, 0.7);
  }
  function lavaschnecke() {
    ball(9.8, 16.4, 8, 2.1, '#7a6266', '#a88c90', '#4a383c');
    ball(4.9, 12.6, 2.6, 3.7, '#7a6266', '#a88c90', '#4a383c');
    stroke([[4.2, 10], [3, 6.2]], INK, 0.95); stroke([[4.2, 10], [3, 6.2]], '#7a6266', 0.55);
    stroke([[5.8, 10], [7, 6.2]], INK, 0.95); stroke([[5.8, 10], [7, 6.2]], '#7a6266', 0.55);
    eye(3, 5.2, 1.35, -0.6, 0); eye(7, 5.2, 1.35, -0.6, 0);
    const gl = X.createRadialGradient(12.4, 10.2, 2, 12.4, 10.2, 8); gl.addColorStop(0, 'rgba(255,150,40,0.6)'); gl.addColorStop(1, 'rgba(255,150,40,0)');
    X.fillStyle = gl; X.beginPath(); X.arc(12.4, 10.2, 8, 0, Math.PI * 2); X.fill();
    ball(12.4, 10.2, 5.4, 5.4, '#4a383c', '#6e5a5e', '#2a1e22');
    X.beginPath();
    for (let a = 0; a < Math.PI * 5; a += 0.1) { const rr = 0.3 + a * 0.27, x = 12.6 + Math.cos(a) * rr, y = 10.2 + Math.sin(a) * rr; a ? X.lineTo(x, y) : X.moveTo(x, y); }
    X.lineWidth = 0.7; X.strokeStyle = '#ff9a1f'; X.stroke(); X.lineWidth = 0.3; X.strokeStyle = '#ffe36b'; X.stroke();
    arcLine(3.8, 13.2, 1.1, 0.4, Math.PI - 0.6, INK, 0.35);
    blush(5.8, 13.6, 0.8);
  }
  function kaefer() {
    const gl = X.createRadialGradient(16.4, 12, 0.5, 16.4, 12, 4); gl.addColorStop(0, 'rgba(255,240,120,0.9)'); gl.addColorStop(1, 'rgba(255,240,120,0)');
    X.fillStyle = gl; X.beginPath(); X.arc(16.4, 12, 4, 0, Math.PI * 2); X.fill();
    ball(15.6, 12, 2.6, 2.4, 'y', '#fff8c0', 'Y');
    X.save(); X.globalAlpha = 0.75;
    ell(12, 6.4, 4, 2, '#e8f4ff', true, -0.5); ell(14.2, 7.2, 3.4, 1.7, '#e8f4ff', true, -0.2);
    X.restore();
    ball(11, 12, 5, 4.2, '#7a3fb0', '#b98ae0', '#4a2070');
    stroke([[11, 8], [11, 16]], INK, 0.3);
    [[9.2, 10.6], [12.8, 11.2], [9.6, 13.8], [12.6, 14]].forEach(([x, y]) => ell(x, y, 0.6, 0.6, '#ffd93b', false));
    ball(5.6, 12.4, 3, 2.8, '#4a2070', '#7a3fb0', '#2a1040');
    stroke([[4.6, 9.8], [3, 6.6]], INK, 0.4); stroke([[6.4, 9.8], [7, 6.4]], INK, 0.4);
    ell(3, 6.6, 0.6, 0.6, 'y'); ell(7, 6.4, 0.6, 0.6, 'y');
    eye(4.6, 12, 1.1, -0.5, 0); eye(6.8, 12, 1, -0.5, 0);
    arcLine(4.6, 13.6, 0.7, 0.3, Math.PI - 0.5, '#ffffff', 0.3);
  }
  function drache() {
    // Schwanz mit Flamme
    X.beginPath(); X.moveTo(22, 24); X.bezierCurveTo(28, 26, 31, 22, 29.6, 16);
    X.lineWidth = 4.2; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 3.2; X.strokeStyle = '#e8452e'; X.stroke();
    flame(29.6, 15.6, 4, -Math.PI / 2, '#ffd93b', '#ff6a1f');
    // Flügel
    poly([[17, 12], [25, 3.4], [26.4, 8.6], [29, 9], [25, 15]], grad(23, 9, 6, '#ff9a5a', '#ffc69a', '#c2462a'));
    stroke([[17.6, 12.2], [25, 4.4]], '#c2462a', 0.35); stroke([[18.4, 13], [26, 9]], '#c2462a', 0.35);
    // Beine
    ball(12.4, 29.4, 3, 1.6, '#e8452e', '#ff8a6a', '#a8281a'); ball(21.6, 29.4, 3, 1.6, '#e8452e', '#ff8a6a', '#a8281a');
    // Körper + Bauch
    ball(17.4, 21.6, 8.6, 7.6, '#e8452e', '#ff8a6a', '#a8281a');
    clipEll(17.4, 21.6, 8.6, 7.6, () => { ball(15.6, 24, 5.4, 5.6, '#ffd36b', '#fff2c0', '#e8a82a', false); [21.4, 23.6, 25.8, 28].forEach((y) => stroke([[11, y], [20, y]], '#e8a82a', 0.35)); });
    // Kopf
    ball(9.4, 11.6, 7.4, 6.4, '#e8452e', '#ff8a6a', '#a8281a');
    ball(4, 14, 3.6, 2.8, '#ff7a5a', '#ffb09a', '#c2462a');
    ell(2.6, 13.2, 0.5, 0.4, INK, false); ell(4.8, 12.8, 0.5, 0.4, INK, false);
    // Hörnchen + Zacken
    poly([[9.6, 5.8], [10.6, 1.6], [12.4, 6]], '#ffe6a0'); poly([[13.4, 6.6], [16, 3], [15.8, 7.8]], '#ffe6a0');
    [[17.6, 13.4], [20.4, 14.4], [23, 16.6]].forEach(([x, y]) => poly([[x - 1.2, y + 0.6], [x + 0.4, y - 1.8], [x + 1.4, y + 1]], '#ffd36b'));
    eye(7.6, 10.6, 1.8, -0.5, 0); eye(11.6, 10.6, 1.7, -0.5, 0);
    X.beginPath(); X.moveTo(3, 15.8); X.quadraticCurveTo(5.6, 17.6, 8.4, 15.6); X.closePath(); fillStroke(col('R'));
    poly([[4.2, 16.1], [4.7, 17], [5.2, 16.3]], '#ffffff', false);
    blush(10, 14.4, 1); blush(14, 14, 0.8);
    // Rauchwölkchen
    X.save(); X.globalAlpha = 0.8; ell(1.4, 10.4, 1.1, 0.9, '#e8e8f0', false); ell(1.2, 8.4, 0.8, 0.7, '#e8e8f0', false); X.restore();
  }

  // ---------- Welt 7: Ananas-Dschungel + Riesen-Vulkan ----------
  function superblume(beam) {
    // Umhang
    X.beginPath(); X.moveTo(6.4, 9); X.quadraticCurveTo(3.6, 13, 4.4, 15.6); X.lineTo(15.6, 15.6); X.quadraticCurveTo(16.4, 13, 13.6, 9); X.closePath();
    fillStroke(grad(10, 12, 6, '#ee3b52', '#ff8a9a', '#9c1b35'));
    stem(10);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + 0.1;
      ball(10 + Math.cos(a) * 4.8, 7.6 + Math.sin(a) * 4.8, 2.4, 1.2, '#ffb11f', '#fff09a', '#e07800', true, a);
    }
    if (beam) { const g = X.createRadialGradient(10, 7.6, 1, 10, 7.6, 9); g.addColorStop(0, 'rgba(255,250,170,0.9)'); g.addColorStop(1, 'rgba(255,250,170,0)'); X.fillStyle = g; X.beginPath(); X.arc(10, 7.6, 9, 0, Math.PI * 2); X.fill(); }
    ball(10, 7.6, 3.9, 3.9, 'b', '#d99a5a', 'B');
    // Sonnenbrille
    X.beginPath(); X.moveTo(6.6, 6.2); X.lineTo(13.6, 6.2); X.lineWidth = 0.5; X.strokeStyle = INK; X.stroke();
    ell(8.4, 7, 1.5, 1.1, '#1d1a2f'); ell(11.8, 7, 1.5, 1.1, '#1d1a2f');
    shine(8, 6.6, 0.6, 0.3, 0.7, 0); shine(11.4, 6.6, 0.6, 0.3, 0.7, 0);
    if (beam) ell(10.2, 9.6, 1, 0.8, col('R')); else arcLine(10, 8.8, 1.5, 0.3, Math.PI - 0.3, INK, 0.4);
    pot();
  }
  function ananasFruit(cx, cy, s) {
    // Krone
    [[-0.5, -1.5], [0, -1.2], [0.5, -1.5], [-0.25, -1.35], [0.25, -1.35]].forEach(([a, l], i) => {
      X.save(); X.translate(cx, cy - 3.2 * s); X.rotate(a);
      X.beginPath(); X.moveTo(-0.8 * s, 0); X.quadraticCurveTo(-0.3 * s, l * 2 * s, 0, l * 3.2 * s); X.quadraticCurveTo(0.3 * s, l * 2 * s, 0.8 * s, 0); X.closePath();
      fillStroke(i < 3 ? col('g') : col('G'));
      X.restore();
    });
    ball(cx, cy, 3 * s, 3.8 * s, '#ffc21f', '#fff09a', '#d98a00');
    clipEll(cx, cy, 3 * s, 3.8 * s, () => {
      for (let k = -4; k <= 4; k++) { stroke([[cx + k * 1.3 * s - 4 * s, cy - 4 * s], [cx + k * 1.3 * s + 4 * s, cy + 4 * s]], '#c27a00', 0.25 * s); stroke([[cx + k * 1.3 * s + 4 * s, cy - 4 * s], [cx + k * 1.3 * s - 4 * s, cy + 4 * s]], '#c27a00', 0.25 * s); }
      shine(cx - 1.2 * s, cy - 1.6 * s, 0.9 * s, 1.5 * s, 0.4);
    });
  }
  function ananaswerfer(thr) {
    stem(10);
    X.save();
    if (thr) { X.translate(10, 14); X.rotate(0.25); X.translate(-10, -14); }
    ananasFruit(10, 8.4, 1.3);
    eye(8.6, 7.6, 1.2, 0.5, 0); eye(11.6, 7.6, 1.2, 0.5, 0);
    if (thr) ell(10.6, 10.4, 1, 0.8, col('R')); else arcLine(10.2, 9.8, 1.1, 0.3, Math.PI - 0.3, INK, 0.38);
    blush(8, 10, 0.7); blush(12.6, 10, 0.7);
    X.restore();
    pot();
  }
  function wasserbombe() {
    stroke([[10, 3.2], [11.6, 1.2]], INK, 0.5);
    ball(10, 11.4, 6.4, 6.8, '#3aa0f0', '#bfe6ff', '#1f5fa0');
    poly([[9, 4.8], [11, 4.8], [10.6, 3.4], [9.4, 3.4]], '#1f5fa0');
    shine(7.4, 8, 1.6, 2.6, 0.55, -0.4);
    dot(8.2, 11, 0.6); dot(11.8, 11, 0.6);
    stroke([[6.8, 9.2], [8.8, 9.8]], INK, 0.4); stroke([[13.2, 9.2], [11.2, 9.8]], INK, 0.4);
    X.beginPath(); X.moveTo(8.4, 13.2); X.quadraticCurveTo(10, 15, 11.6, 13.2); X.closePath(); fillStroke(col('R'));
    ell(15.6, 15.6, 0.7, 1, '#bfe6ff'); ell(4.4, 16.4, 0.5, 0.8, '#bfe6ff');
  }
  function wasserpilz() {
    X.beginPath(); X.moveTo(7, 18.8); X.quadraticCurveTo(6.2, 13.4, 7.6, 10.4); X.lineTo(12.4, 10.4); X.quadraticCurveTo(13.8, 13.4, 13, 18.8); X.closePath();
    fillStroke(grad(10, 14.5, 5, '#e8f6ff', '#ffffff', '#9cc8e8'));
    dot(8.7, 14, 0.55); dot(11.3, 14, 0.55);
    arcLine(10, 15, 1.2, 0.35, Math.PI - 0.35, INK, 0.38);
    blush(7.8, 15.6, 0.7); blush(12.2, 15.6, 0.7);
    X.save();
    X.beginPath(); X.moveTo(1.2, 11); X.bezierCurveTo(1.2, 1.6, 18.8, 1.6, 18.8, 11); X.quadraticCurveTo(10, 13.2, 1.2, 11); X.closePath();
    fillStroke(grad(10, 6.5, 9, '#2f86e0', '#9fdcff', '#1a4f9a'));
    X.clip();
    [[4.4, 8.4, 1.2], [15.4, 8.2, 1.1], [8, 4, 0.8], [13.6, 4.6, 0.7], [10.4, 8.6, 0.9]].forEach(([x, y, r]) => { X.beginPath(); X.moveTo(x, y - r * 1.6); X.quadraticCurveTo(x + r, y, x, y + r); X.quadraticCurveTo(x - r, y, x, y - r * 1.6); X.fillStyle = '#e8f8ff'; X.fill(); });
    shine(5.6, 5.2, 1.8, 0.7, 0.4);
    X.restore();
    // Fontäne
    X.beginPath(); X.moveTo(10, 3.2); X.quadraticCurveTo(8.6, 0.6, 7, 1.6); X.moveTo(10, 3.2); X.quadraticCurveTo(11.4, 0.6, 13, 1.6);
    X.lineWidth = 0.7; X.strokeStyle = '#9fdcff'; X.lineCap = 'round'; X.stroke();
  }
  function affe() {
    X.beginPath(); X.moveTo(14, 15); X.bezierCurveTo(19.6, 15, 19.6, 8, 16.6, 8.4);
    X.lineWidth = 1.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.9; X.strokeStyle = col('b'); X.stroke();
    ball(8, 18.2, 2, 1.1, 'b', '#c98a52', 'B'); ball(13.4, 18.2, 2, 1.1, 'b', '#c98a52', 'B');
    ball(11, 14.2, 4.6, 4.2, 'b', '#c98a52', 'B');
    ell(10.4, 14.8, 2.6, 2.6, '#f3d3a8', false);
    ball(4.6, 9, 1.6, 1.6, 'b', '#c98a52', 'B'); ell(4.6, 9, 0.9, 0.9, '#f3d3a8', false);
    ball(8.4, 8.6, 4.4, 4.2, 'b', '#c98a52', 'B');
    X.beginPath(); X.ellipse(7.4, 9.6, 3, 2.8, 0, 0, Math.PI * 2); fillStroke('#f3d3a8');
    eye(6.4, 8.8, 1.1, -0.5, 0); eye(8.8, 8.8, 1.1, -0.5, 0);
    ell(6.6, 10.6, 0.35, 0.25, INK, false); ell(7.6, 10.6, 0.35, 0.25, INK, false);
    arcLine(7, 10.8, 1.1, 0.4, Math.PI - 0.4, INK, 0.35);
    // Banane
    X.beginPath(); X.moveTo(3, 13); X.quadraticCurveTo(4, 17, 7.6, 16.4); X.quadraticCurveTo(4.6, 15.8, 4.2, 12.6); X.closePath(); fillStroke('#ffe14a');
  }
  function tukan() {
    ell(13, 8.4, 4.6, 2, '#2a2440', true, 0.5);
    ball(11.6, 12, 5, 4, '#2a2440', '#4a4460', '#14101f');
    poly([[15.6, 12], [19.6, 10.4], [19.2, 14.6]], '#2a2440');
    ell(8.4, 12.6, 2.4, 2.6, '#ffffff');
    // Schnabel
    X.beginPath(); X.moveTo(7.6, 9.6); X.quadraticCurveTo(1, 9, 0.6, 12.4); X.quadraticCurveTo(3.4, 12.4, 7.8, 12.2); X.closePath();
    const g = X.createLinearGradient(0.6, 0, 7.6, 0); g.addColorStop(0, '#ee3b52'); g.addColorStop(0.4, '#ff9a1f'); g.addColorStop(1, '#ffd93b'); fillStroke(g);
    stroke([[1.4, 11.4], [7.6, 11]], INK, 0.25);
    eye(9, 10.2, 1.1, -0.5, 0);
    ell(9, 10.2, 1.6, 1.6, 'rgba(0,0,0,0)', true);
    ell(11, 15.8, 0.6, 1, '#ff9a1f'); ell(12.6, 15.8, 0.6, 1, '#ff9a1f');
  }
  function faultier() {
    ball(11.6, 14.4, 6.4, 4.6, '#9c8670', '#c9b49c', '#6e5a48');
    [[6, 18], [16, 18]].forEach(([x, y]) => { ball(x, y, 2, 1.1, '#9c8670', '#c9b49c', '#6e5a48'); stroke([[x - 1.6, y + 0.6], [x - 2.2, y + 1.2]], '#f3e6c8', 0.35); stroke([[x - 0.8, y + 0.8], [x - 1.2, y + 1.4]], '#f3e6c8', 0.35); });
    ball(6.8, 9.6, 4.6, 4.2, '#9c8670', '#c9b49c', '#6e5a48');
    ell(6.4, 10, 3.6, 3, '#f3e6c8', false);
    ell(5, 9.4, 1.5, 1, '#5e463b', false, -0.3); ell(8, 9.4, 1.5, 1, '#5e463b', false, 0.3);
    arcLine(5, 9.4, 0.6, 0.2, Math.PI - 0.2, '#ffffff', 0.35); arcLine(8, 9.4, 0.6, 0.2, Math.PI - 0.2, '#ffffff', 0.35);
    ell(6.5, 10.8, 0.6, 0.45, INK, false);
    arcLine(6.5, 11.2, 1.2, 0.4, Math.PI - 0.4, INK, 0.33);
    blush(4.4, 11.4, 0.6); blush(8.6, 11.4, 0.6);
  }
  function chamaeleon() {
    X.beginPath(); X.moveTo(15, 14.6); X.bezierCurveTo(19.4, 15, 19.6, 10, 17, 10.4); X.bezierCurveTo(15.6, 10.8, 16, 12.6, 17.4, 12.2);
    X.lineWidth = 1.7; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 1; X.strokeStyle = '#4fc24a'; X.stroke();
    [[7.6, 17.6], [13, 17.6]].forEach(([x, y]) => ball(x, y, 1.3, 1, '#4fc24a', '#a6f08a', '#2a8a30'));
    ball(10.6, 14, 5.6, 3.4, '#4fc24a', '#a6f08a', '#2a8a30');
    clipEll(10.6, 14, 5.6, 3.4, () => { [8.6, 11, 13.4].forEach((x) => stroke([[x, 10.6], [x - 0.6, 17.4]], '#ffd93b', 0.6)); });
    poly([[2, 13.2], [5.6, 9.2], [8, 12.4], [7, 15.2]], grad(5, 12, 4, '#4fc24a', '#a6f08a', '#2a8a30'));
    poly([[5, 10.2], [6.4, 7.8], [7.4, 10.8]], '#2a8a30');
    ball(6, 11.6, 1.8, 1.8, '#4fc24a', '#a6f08a', '#2a8a30');
    eye(5.8, 11.6, 1.1, -0.6, 0);
    arcLine(3.2, 13.4, 0.9, 0.3, Math.PI - 0.6, INK, 0.3);
  }
  function gorilla() {
    // Arme
    ball(5, 24, 3.6, 6, '#4a4458', '#6e6880', '#2a2636', true, 0.25);
    ball(27.4, 24, 3.6, 6, '#4a4458', '#6e6880', '#2a2636', true, -0.25);
    ball(5.4, 29.4, 2.8, 1.8, '#7a7090', '#a49ab8', '#4a4458'); ball(27, 29.4, 2.8, 1.8, '#7a7090', '#a49ab8', '#4a4458');
    ball(12, 29.6, 3, 1.6, '#4a4458', '#6e6880', '#2a2636'); ball(21, 29.6, 3, 1.6, '#4a4458', '#6e6880', '#2a2636');
    ball(16.4, 21.6, 9.4, 8.4, '#4a4458', '#6e6880', '#2a2636');
    ell(16.4, 22.6, 6, 5.6, '#a49ab8', false);
    stroke([[13, 20.4], [15.6, 21.4]], '#7a7090', 0.4); stroke([[19.8, 20.4], [17.2, 21.4]], '#7a7090', 0.4);
    ball(14, 11.6, 7, 6.4, '#4a4458', '#6e6880', '#2a2636');
    X.beginPath(); X.ellipse(12.8, 13.2, 5, 4.2, 0, 0, Math.PI * 2); fillStroke('#c9b8a8');
    ell(12.4, 9.6, 4.4, 1.2, '#2a2636', false);
    eye(10.6, 11.2, 1.4, -0.5, 0); eye(14.4, 11.2, 1.4, -0.5, 0);
    ell(11.6, 14, 0.6, 0.45, INK, false); ell(13.4, 14, 0.6, 0.45, INK, false);
    arcLine(12.4, 14.6, 2, 0.4, Math.PI - 0.4, INK, 0.45);
    blush(9.4, 14.4, 0.9); blush(16, 14.4, 0.9);
    // Ananas-Krone
    [[10, 5.4, -0.5], [12, 4.4, -0.2], [14, 4.2, 0.1], [16, 4.8, 0.4], [18, 6, 0.7]].forEach(([x, y, a]) => {
      X.save(); X.translate(x, y + 1.6); X.rotate(a);
      X.beginPath(); X.moveTo(-0.9, 0); X.quadraticCurveTo(-0.3, -2.6, 0, -4); X.quadraticCurveTo(0.3, -2.6, 0.9, 0); X.closePath(); fillStroke(col('g'));
      X.restore();
    });
    X.beginPath(); X.ellipse(14, 6.4, 5.4, 1.6, 0.15, 0, Math.PI * 2); fillStroke(grad(14, 6.4, 5, '#ffc21f', '#fff09a', '#d98a00'));
    ananasFruit(29, 24.8, 0.8);
  }
  function vulkan(out) {
    const base = out ? '#7e7a86' : '#6a3a30', light = out ? '#b0acb8' : '#9a5a44', dark = out ? '#4e4a56' : '#3a1e1a';
    if (!out) { const g = X.createRadialGradient(16, 6, 1, 16, 6, 9); g.addColorStop(0, 'rgba(255,180,60,0.9)'); g.addColorStop(1, 'rgba(255,120,40,0)'); X.fillStyle = g; X.beginPath(); X.arc(16, 6, 9, 0, Math.PI * 2); X.fill(); }
    X.beginPath(); X.moveTo(1, 31); X.quadraticCurveTo(8, 18, 11.4, 7); X.lineTo(20.6, 7); X.quadraticCurveTo(24, 18, 31, 31); X.closePath();
    const g2 = X.createLinearGradient(0, 7, 0, 31); g2.addColorStop(0, light); g2.addColorStop(1, dark); fillStroke(g2);
    X.beginPath(); X.ellipse(16, 7, 4.8, 1.6, 0, 0, Math.PI * 2); fillStroke(out ? '#5ab4e8' : '#ffd93b');
    if (!out) {
      [[12.4, 8, 10.6, 15], [18.6, 8, 21, 17.4]].forEach(([x0, y0, x1, y1]) => { X.beginPath(); X.moveTo(x0, y0); X.quadraticCurveTo(x0 - 0.6, (y0 + y1) / 2, x1, y1); X.lineWidth = 1.6; X.strokeStyle = '#ff7a1f'; X.lineCap = 'round'; X.stroke(); ell(x1, y1, 0.9, 1, '#ff7a1f', false); });
      // Brummel-Gesicht
      stroke([[10.4, 17.4], [13.6, 18.6]], INK, 0.7); stroke([[21.6, 17.4], [18.4, 18.6]], INK, 0.7);
      eye(12.4, 20.4, 1.7, 0, 0); eye(19.6, 20.4, 1.7, 0, 0);
      X.beginPath(); X.moveTo(13.4, 25.6); X.quadraticCurveTo(16, 23.8, 18.6, 25.6); X.lineWidth = 0.6; X.strokeStyle = INK; X.stroke();
      X.save(); X.globalAlpha = 0.8; ell(14, 3.4, 1.8, 1.4, '#8a8090', false); ell(17.6, 1.8, 1.4, 1.1, '#8a8090', false); X.restore();
    } else {
      arcLine(12.4, 20, 1.4, 0.3, Math.PI - 0.3, INK, 0.5); arcLine(19.6, 20, 1.4, 0.3, Math.PI - 0.3, INK, 0.5);
      arcLine(16, 23.4, 1.8, 0.3, Math.PI - 0.3, INK, 0.5);
      blush(10.6, 22.6, 1.2); blush(21.4, 22.6, 1.2);
      X.save(); X.globalAlpha = 0.85; ell(13.4, 3.6, 2, 1.5, '#ffffff', false); ell(17.4, 2, 1.6, 1.2, '#ffffff', false); ell(20, 4, 1.2, 0.9, '#ffffff', false); X.restore();
    }
  }

  // ---------- Welt 8: Pflanzenwelt ----------
  function ranke(shoot) {
    stroke([[10, 16], [10.6, 12.4], [9.6, 9.4]], 'G', 1.6); stroke([[10, 16], [10.6, 12.4], [9.6, 9.4]], 'g', 0.9);
    [[6, 12.6, 1], [14, 11.6, -1]].forEach(([x, y, s]) => {
      X.beginPath();
      for (let a = 0; a < Math.PI * 3; a += 0.15) { const r = 0.3 + a * 0.3, px = x + Math.cos(a) * r * s, py = y + Math.sin(a) * r; a ? X.lineTo(px, py) : X.moveTo(px, py); }
      X.lineWidth = 0.5; X.strokeStyle = col('G'); X.lineCap = 'round'; X.stroke();
    });
    leaf(10.3, 14, 4.4, Math.PI + 0.45); leaf(10.3, 13.6, 4.4, -0.45);
    leaf(6.4, 8.8, 2.6, Math.PI - 0.5); leaf(13.6, 8.8, 2.6, 0.5);
    ball(10, 7.4, 4.8, 4.4, '#ff5f8f', '#ffb3cb', '#c22a5c');
    arcLine(10.6, 5.6, 2.4, Math.PI * 1.1, Math.PI * 1.9, '#c22a5c', 0.35);
    arcLine(9.4, 5.4, 1.3, Math.PI * 0.9, Math.PI * 1.8, '#c22a5c', 0.3);
    eye(8.6, 7.6, 1.2, 0.4, 0); eye(11.4, 7.6, 1.2, 0.4, 0);
    if (shoot) ell(12.4, 10, 1.1, 0.9, col('R')); else arcLine(10.2, 9.4, 1.1, 0.3, Math.PI - 0.3, INK, 0.38);
    blush(7.4, 9.6, 0.6); blush(12.8, 9.4, 0.6);
    pot();
  }
  function heuschrecke() {
    stroke([[13, 13], [17, 8.4], [16.4, 18.4]], INK, 1.6); stroke([[13, 13], [17, 8.4], [16.4, 18.4]], '#5cc24a', 0.9);
    stroke([[7, 15], [6, 18.6]], INK, 0.8); stroke([[9.6, 15.4], [9.4, 18.6]], INK, 0.8);
    ball(11, 13.6, 6.4, 2.8, '#7ed957', '#c8f7a0', '#3f9a36');
    clipEll(11, 13.6, 6.4, 2.8, () => { [10, 12.4, 14.8].forEach((x) => stroke([[x, 11], [x - 0.4, 16.4]], '#3f9a36', 0.3)); });
    X.save(); X.globalAlpha = 0.85; ell(13, 11.4, 4.6, 1.3, '#c8f7a0', true, -0.15); X.restore();
    ball(5, 11.6, 3.2, 3, '#7ed957', '#c8f7a0', '#3f9a36');
    stroke([[4.4, 8.8], [2.4, 3.6]], INK, 0.35); stroke([[5.6, 8.8], [6.6, 3.4]], INK, 0.35);
    eye(4, 10.8, 1.3, -0.5, 0); eye(6.4, 10.6, 1.2, -0.5, 0);
    arcLine(3.8, 12.8, 0.9, 0.3, Math.PI - 0.5, INK, 0.33);
    blush(6, 13, 0.6);
  }
  function wuehlmaus() {
    stroke([[15.6, 16], [18.6, 15.4], [19.2, 12.8]], INK, 0.9); stroke([[15.6, 16], [18.6, 15.4], [19.2, 12.8]], '#e8a8a0', 0.45);
    ball(7.6, 18.6, 1.8, 0.9, '#7a5a46', '#a8846a', '#4a3424'); ball(13.6, 18.6, 1.8, 0.9, '#7a5a46', '#a8846a', '#4a3424');
    ball(11.4, 14.4, 6, 4.6, '#9a7a62', '#c8a88c', '#6a4e3a');
    ball(5.6, 12.6, 3.8, 3.4, '#9a7a62', '#c8a88c', '#6a4e3a');
    ball(7.6, 9, 1.6, 1.6, '#9a7a62', '#c8a88c', '#6a4e3a'); ell(7.6, 9, 0.9, 0.9, '#f0b8b0', false);
    ell(2, 13.2, 0.8, 0.7, '#ff8fbd');
    eye(4.4, 11.6, 1.2, -0.5, 0); eye(6.8, 11.6, 1.1, -0.5, 0);
    stroke([[2.6, 13.6], [0.4, 13]], INK, 0.2); stroke([[2.6, 14], [0.4, 14.6]], INK, 0.2);
    poly([[3.4, 14.6], [4.4, 14.6], [3.9, 15.8]], '#ffffff');
    blush(6.6, 14, 0.7);
  }
  function hirschkaefer() {
    [7, 10.6, 14].forEach((x) => stroke([[x, 15], [x - 1, 18.6]], INK, 0.6));
    ball(12, 13.4, 6, 4.6, '#7a3a20', '#b8683a', '#4a1e10');
    stroke([[12, 9], [12, 17.8]], INK, 0.35);
    shine(10.2, 10.8, 1.6, 0.7, 0.45);
    ball(5.8, 13.4, 2.8, 2.6, '#4a2414', '#7a3a20', '#2a1008');
    X.beginPath(); X.moveTo(4.6, 11.6); X.quadraticCurveTo(1.2, 9.6, 1.4, 6.6); X.quadraticCurveTo(2.4, 8.2, 3.2, 7.8); X.quadraticCurveTo(3.2, 9.6, 5.4, 10.8); X.closePath(); fillStroke(grad(3, 9, 3, '#b8683a', '#e09a6a', '#7a3a20'));
    X.beginPath(); X.moveTo(4.2, 14.6); X.quadraticCurveTo(0.8, 15.4, 0.6, 12.8); X.quadraticCurveTo(1.8, 13.8, 2.4, 13.2); X.quadraticCurveTo(2.8, 14, 4.6, 13.6); X.closePath(); fillStroke(grad(2.4, 14, 2, '#b8683a', '#e09a6a', '#7a3a20'));
    eye(5.2, 12.6, 1, -0.5, 0); eye(7, 12.8, 0.9, -0.5, 0);
    arcLine(5.8, 14.4, 0.7, 0.3, Math.PI - 0.3, '#ffffff', 0.3);
  }
  function wildschwein() {
    [[10, 29.4], [15, 29.6], [21, 29.6], [26, 29.4]].forEach(([x, y]) => ball(x, y, 2.4, 1.6, '#4a3424', '#6e5040', '#2a1c12'));
    arcLine(29.6, 18, 1.6, -Math.PI / 2, Math.PI, INK, 1); arcLine(29.6, 18, 1.6, -Math.PI / 2, Math.PI, '#7a5a42', 0.5);
    ball(18.6, 21, 11, 8, '#7a5a42', '#a8846a', '#4a3424');
    for (let i = 0; i < 7; i++) { const x = 12 + i * 2.6, d = Math.abs(i - 3); poly([[x - 1, 13.8 + d * 0.4], [x + 0.4, 10.8 + d * 0.5], [x + 1.4, 14 + d * 0.4]], '#4a3424'); }
    ell(19, 24, 6, 3.6, '#a8846a', false);
    ball(9, 19, 7, 6.4, '#7a5a42', '#a8846a', '#4a3424');
    poly([[9, 13.6], [11.2, 9.8], [12.6, 14.4]], '#6a4a34');
    ball(3.4, 21.4, 3, 2.6, '#e8a0a0', '#ffd0d0', '#b86a6a');
    ell(2.4, 21.2, 0.5, 0.7, INK, false); ell(4.4, 21.2, 0.5, 0.7, INK, false);
    poly([[5, 23.8], [4.2, 26.8], [6.2, 24.2]], '#fffbe8'); poly([[7.4, 24], [7.8, 26.8], [8.8, 23.8]], '#fffbe8');
    eye(6.6, 16.6, 1.6, -0.5, 0); eye(10.4, 16.6, 1.5, -0.5, 0);
    stroke([[5, 14.4], [7.6, 14.8]], INK, 0.5); stroke([[11.8, 14.4], [9.4, 14.8]], INK, 0.5);
    blush(11.8, 21, 1);
    [[4.6, 13.2], [7.2, 11.6], [10.2, 11], [13, 12]].forEach(([x, y], i) => {
      const c = ['#ff5f8f', '#ffd93b', '#a056dc', '#ff9a1f'][i];
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; ell(x + Math.cos(a) * 1, y + Math.sin(a) * 1, 0.85, 0.85, c, false); }
      ell(x, y, 0.6, 0.6, '#fff6c0', false);
    });
  }

  // ---------- Welt 9: Gewitter-Welt ----------
  function bolt(cx, cy, s, fill) {
    poly([[cx + 1 * s, cy - 4 * s], [cx - 1.8 * s, cy + 0.6 * s], [cx + 0.1 * s, cy + 0.6 * s], [cx - 1 * s, cy + 4 * s], [cx + 2 * s, cy - 1 * s], [cx + 0.1 * s, cy - 1 * s]], fill || grad(cx, cy, 4 * s, 'y', '#fff7c0', 'Y'));
  }
  function blitzblume(zap) {
    stem(10);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; X.save(); X.translate(10 + Math.cos(a) * 4.6, 7.6 + Math.sin(a) * 4.6); X.rotate(a + Math.PI / 2); bolt(0, 0, 0.55); X.restore(); }
    ball(10, 7.6, 3.6, 3.6, '#5b4fd6', '#a8a0ff', '#2f2690');
    eye(8.7, 7.2, 1.1, 0.4, 0); eye(11.3, 7.2, 1.1, 0.4, 0);
    if (zap) ell(10.2, 9.6, 0.9, 0.7, col('R')); else arcLine(10, 8.8, 1.1, 0.3, Math.PI - 0.3, '#ffffff', 0.35);
    pot();
  }
  function frosch() {
    ball(14.8, 17.2, 3.4, 2, '#4fc24a', '#a6f08a', '#2a8a30');
    ball(10.4, 14, 6.4, 4.8, '#4fc24a', '#a6f08a', '#2a8a30');
    ell(9, 15.6, 4, 2.6, '#e8f8b0', false);
    ball(5.4, 18.4, 2, 1, '#4fc24a', '#a6f08a', '#2a8a30');
    ball(6.6, 9.8, 2.4, 2.4, '#4fc24a', '#a6f08a', '#2a8a30'); ball(11, 9.8, 2.4, 2.4, '#4fc24a', '#a6f08a', '#2a8a30');
    eye(6.6, 9.8, 1.6, -0.4, 0); eye(11, 9.8, 1.6, -0.4, 0);
    X.beginPath(); X.moveTo(4.6, 13); X.quadraticCurveTo(8, 15.6, 12, 13); X.lineWidth = 0.4; X.strokeStyle = INK; X.stroke();
    blush(5, 14, 0.8); blush(12.8, 13.6, 0.8);
    // Regenhut
    X.beginPath(); X.ellipse(8.8, 7.4, 5.2, 1.1, -0.05, 0, Math.PI * 2); fillStroke(col('y'));
    X.beginPath(); X.moveTo(5.8, 7.2); X.quadraticCurveTo(8.8, 2.4, 11.8, 7.2); X.closePath(); fillStroke(grad(8.8, 5, 3, 'y', '#fff7c0', 'Y'));
  }
  function wolkenschaf() {
    [7, 10, 13, 15.6].forEach((x) => { stroke([[x, 15], [x, 18.4]], INK, 0.9); });
    [[8, 12, 3], [11.6, 10.6, 3.4], [15, 12.4, 3], [10, 14.6, 3.2], [14, 15, 2.8]].forEach(([x, y, r]) => ball(x, y, r, r * 0.9, '#e8ecf6', '#ffffff', '#a8b0c8', false));
    bolt(15.4, 8.6, 0.45);
    ball(5, 12.4, 2.6, 3, '#4a4458', '#6e6880', '#2a2636');
    ell(6.8, 10.4, 1.4, 0.7, '#4a4458', true, 0.5);
    eye(4.2, 11.6, 1, -0.5, 0); eye(6, 11.8, 0.9, -0.5, 0);
    arcLine(4.4, 13.6, 0.7, 0.3, Math.PI - 0.3, '#ffffff', 0.3);
  }
  function hund() {
    stroke([[15.6, 12.6], [18.6, 9.2]], INK, 1.4); stroke([[15.6, 12.6], [18.6, 9.2]], '#c98a52', 0.8);
    [[7.4, 18.4], [10, 18.6], [13, 18.6], [15.4, 18.4]].forEach(([x, y]) => ball(x, y, 1.2, 0.9, '#c98a52', '#f0c08a', '#8a5a2a'));
    ball(11.6, 14.2, 5.4, 4, '#c98a52', '#f0c08a', '#8a5a2a');
    ball(5.6, 10.6, 3.8, 3.6, '#c98a52', '#f0c08a', '#8a5a2a');
    ell(2.6, 12, 1.9, 1.4, '#f3d3a8');
    ell(1.2, 11.4, 0.7, 0.6, INK, false);
    ell(7.8, 10.2, 1.3, 2.6, '#8a5a2a', true, -0.3);
    eye(4.6, 9.6, 1.1, -0.5, 0);
    ell(3, 13.8, 0.6, 0.9, '#ff8fbd');
    [[9, 6.2], [12.6, 8.4], [3, 6], [16, 9.8], [6.4, 5.2]].forEach(([x, y]) => ell(x, y, 0.55, 0.85, '#9fe8ff'));
    arcLine(10.6, 7.6, 2.2, Math.PI * 1.15, Math.PI * 1.45, '#9fe8ff', 0.35);
  }
  function donnerwolke() {
    bolt(10, 26.6, 1);
    bolt(22, 27.6, 0.85);
    [[15, 26.4], [18, 29], [7, 29.4], [26, 25.8]].forEach(([x, y]) => ell(x, y, 0.6, 1, '#9fe8ff'));
    [[8.6, 17, 6], [16, 12.2, 7.4], [23.4, 16, 6.4], [12.6, 20.4, 6], [20, 20.4, 6.4]].forEach(([x, y, r]) => ball(x, y, r, r * 0.9, '#7a7f9e', '#b8bcd8', '#4a4e6e', false));
    shine(13, 8.6, 2.6, 1.1, 0.35);
    eye(12.6, 16, 1.9, -0.5, 0); eye(18, 16, 1.8, -0.5, 0);
    stroke([[10.4, 13], [13.6, 14]], INK, 0.6); stroke([[20.2, 13], [17, 14]], INK, 0.6);
    X.beginPath(); X.moveTo(12.8, 20.4); X.quadraticCurveTo(15.3, 18.8, 17.8, 20.4); X.lineWidth = 0.6; X.strokeStyle = INK; X.stroke();
    blush(9.8, 19.6, 1.1); blush(21, 19.6, 1.1);
  }

  // ---------- Welt 10: Süßigkeiten-Welt ----------
  function cane(cx, cy, s, rot) {
    X.save(); X.translate(cx, cy); X.rotate(rot || 0); X.scale(s, s);
    const path = () => { X.beginPath(); X.moveTo(0, 5); X.lineTo(0, -2); X.arc(-2, -2, 2, 0, Math.PI, true); };
    path(); X.lineWidth = 2.2; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke();
    path(); X.lineWidth = 1.4; X.strokeStyle = '#ffffff'; X.stroke();
    X.setLineDash([0.9, 0.9]); path(); X.lineCap = 'butt'; X.strokeStyle = '#ee3b52'; X.lineWidth = 1.4; X.stroke(); X.setLineDash([]);
    X.restore();
  }
  function lolliblume() {
    stroke([[10, 16], [10, 9.6]], INK, 1.4); stroke([[10, 16], [10, 9.6]], '#ffffff', 0.8);
    leaf(10, 14.2, 4.4, Math.PI + 0.35); leaf(10, 14.2, 4.4, -0.35);
    ball(10, 7, 5, 5, '#ff8fbd', '#ffd0e3', '#e0508a');
    X.save(); X.beginPath(); X.arc(10, 7, 4.8, 0, Math.PI * 2); X.clip();
    X.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.12) { const r = 0.2 + a * 0.25, x = 10 + Math.cos(a) * r, y = 7 + Math.sin(a) * r; a ? X.lineTo(x, y) : X.moveTo(x, y); }
    X.lineWidth = 0.9; X.strokeStyle = '#ffffff'; X.stroke();
    X.restore();
    dot(8.4, 6.6, 0.55); dot(11.6, 6.6, 0.55);
    arcLine(10, 7.8, 1.4, 0.35, Math.PI - 0.35, INK, 0.4);
    blush(7.4, 8.4, 0.7); blush(12.6, 8.4, 0.7);
    pot();
  }
  function zuckerwerfer(thr) {
    stem(10);
    ball(10, 7.8, 4.6, 4.4, '#ffffff', '#ffffff', '#e0d8e8');
    X.save(); X.beginPath(); X.arc(10, 7.8, 4.4, 0, Math.PI * 2); X.clip();
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; X.beginPath(); X.moveTo(10, 7.8); X.arc(10, 7.8, 5, a, a + Math.PI / 6); X.closePath(); X.fillStyle = '#ee3b52'; X.fill(); }
    X.restore();
    ell(10, 8.2, 2.9, 2.2, '#ffffff', false);
    dot(9, 7.6, 0.5); dot(11.2, 7.6, 0.5);
    if (thr) ell(10.2, 9.2, 0.7, 0.6, col('R')); else arcLine(10.1, 8.6, 0.9, 0.3, Math.PI - 0.3, INK, 0.35);
    cane(15.6, thr ? 6.2 : 7.4, 0.75, thr ? 1 : 0.25);
    pot();
  }
  function ameise() {
    [[8, 15], [11, 15.4], [14, 15]].forEach(([x, y], i) => { stroke([[x, y], [x - 1.6, 18.6]], INK, 0.45); stroke([[x, y], [x + 1.2, 18.6]], INK, 0.45); });
    ball(15, 14, 3.4, 2.8, '#8a2a1a', '#c85a3a', '#4a1008');
    ball(10.4, 14.4, 2, 1.8, '#8a2a1a', '#c85a3a', '#4a1008');
    X.beginPath(); X.rect(12.4, 8.2, 3.6, 3.4); fillStroke('#ffffff'); shine(13.4, 9, 0.6, 0.4, 0.6);
    ball(6, 12.6, 3, 2.8, '#8a2a1a', '#c85a3a', '#4a1008');
    stroke([[5, 10.2], [3.6, 6.6], [2.2, 6.2]], INK, 0.4); stroke([[6.6, 10], [7, 6.4], [8.2, 5.8]], INK, 0.4);
    eye(5, 12.2, 1.1, -0.5, 0); eye(7.2, 12.2, 1, -0.5, 0);
    arcLine(5.6, 14, 0.7, 0.3, Math.PI - 0.3, '#ffffff', 0.3);
  }
  function gummibaer() {
    const c = ['#3fd06a', '#a8f7b8', '#1f8a40'];
    X.save(); X.globalAlpha = 0.93;
    ball(7.6, 18.2, 2, 1.2, ...c); ball(13, 18.2, 2, 1.2, ...c);
    ball(10.4, 14, 4.6, 4.4, ...c);
    ball(5, 13.4, 1.6, 1.8, ...c); ball(15.6, 13.4, 1.6, 1.8, ...c);
    ball(7, 5.4, 1.5, 1.5, ...c); ball(12, 5.4, 1.5, 1.5, ...c);
    ball(9.6, 8.4, 3.8, 3.4, ...c);
    X.restore();
    shine(8.4, 12.4, 1, 2, 0.6); shine(8, 7, 0.9, 0.6, 0.7);
    dot(8.4, 8.2, 0.5); dot(10.8, 8.2, 0.5);
    arcLine(9.6, 9.4, 0.9, 0.3, Math.PI - 0.3, INK, 0.33);
    blush(7.2, 9.6, 0.6); blush(12, 9.6, 0.6);
  }
  function naschkatze() {
    X.beginPath(); X.moveTo(16, 14); X.bezierCurveTo(19.6, 13.6, 19.4, 8.6, 17.4, 8.8);
    X.lineWidth = 1.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.9; X.strokeStyle = '#ff9a4a'; X.stroke();
    [[8, 18.4], [10.6, 18.6], [13.4, 18.6], [15.6, 18.4]].forEach(([x, y]) => ball(x, y, 1.2, 0.9, '#ff9a4a', '#ffc890', '#c86a20'));
    ball(12, 14.2, 5, 3.8, '#ff9a4a', '#ffc890', '#c86a20');
    clipEll(12, 14.2, 5, 3.8, () => { [11, 13.4, 15.6].forEach((x) => stroke([[x, 10.4], [x - 0.6, 13.4]], '#c86a20', 0.6)); });
    poly([[3.6, 8.8], [3.8, 5.2], [6.2, 7.6]], '#ff9a4a'); poly([[6.8, 7.4], [8.8, 5], [9, 8.8]], '#ff9a4a');
    ball(6.2, 10.8, 3.8, 3.4, '#ff9a4a', '#ffc890', '#c86a20');
    ell(5.4, 12.2, 2, 1.4, '#fff0dc', false);
    eye(4.9, 10.2, 1.1, -0.5, 0); eye(7.4, 10.2, 1, -0.5, 0);
    ell(4.6, 11.8, 0.5, 0.4, '#ff8fbd', false);
    stroke([[3.6, 12.2], [1.2, 11.8]], INK, 0.2); stroke([[3.6, 12.6], [1.2, 13.2]], INK, 0.2);
    arcLine(5, 12.6, 0.7, 0.3, Math.PI - 0.3, INK, 0.3);
    // Lolli
    stroke([[3.2, 13.6], [2.2, 17.4]], INK, 0.9); stroke([[3.2, 13.6], [2.2, 17.4]], '#ffffff', 0.5);
    ball(3.4, 13.2, 1.8, 1.8, '#a056dc', '#dcb3f7', '#6b2fa0');
    arcLine(3.4, 13.2, 1, 0, Math.PI * 1.4, '#ffffff', 0.35);
  }
  function koenigin() {
    [[12, 24], [16, 24.6], [20, 24.6]].forEach(([x, y]) => { stroke([[x, y], [x - 2.4, 30.4]], INK, 0.7); stroke([[x, y], [x + 1.8, 30.4]], INK, 0.7); });
    ball(24.4, 21.4, 6.8, 5.8, '#8a2a1a', '#c85a3a', '#4a1008');
    clipEll(24.4, 21.4, 6.8, 5.8, () => { [21.6, 24.4, 27.2].forEach((x) => stroke([[x, 15], [x, 28]], '#a8402a', 0.4)); });
    ball(16, 21.6, 3.6, 3.2, '#8a2a1a', '#c85a3a', '#4a1008');
    X.save(); X.globalAlpha = 0.8; ell(21, 13, 5, 2, '#e8f4ff', true, -0.4); X.restore();
    ball(9.6, 16.6, 6.4, 6, '#8a2a1a', '#c85a3a', '#4a1008');
    stroke([[7.6, 11.4], [5, 6], [3.4, 5.6]], INK, 0.5); stroke([[11.4, 11], [12.6, 5.8], [14, 5.2]], INK, 0.5);
    ell(3.4, 5.6, 0.9, 0.9, '#ff8fbd'); ell(14, 5.2, 0.9, 0.9, '#ff8fbd');
    poly([[5.6, 11.6], [5.4, 7.4], [7.4, 9.4], [9.4, 6.6], [11.4, 9.4], [13.4, 7.4], [13.2, 11.6]], grad(9.4, 9, 4, 'y', '#fff7c0', 'Y'));
    ell(9.4, 9.8, 0.7, 0.7, '#ee3b52', false);
    eye(7.4, 16, 1.6, -0.5, 0); eye(11, 16, 1.5, -0.5, 0);
    stroke([[6.2, 14], [5.4, 13.2]], INK, 0.35); stroke([[7.4, 13.8], [7.2, 12.8]], INK, 0.35);
    arcLine(8.4, 19, 1.4, 0.3, Math.PI - 0.3, INK, 0.45);
    blush(5.8, 19, 1); blush(12.4, 19, 1);
    cane(3.4, 23.6, 1.3, -0.25);
  }

  // ---------- Welt 11: Geheim-Welt ----------
  function laterne() {
    stem(10);
    stroke([[10, 2.6], [10.6, 0.8]], 'G', 0.6);
    X.beginPath(); X.moveTo(10, 2.4); X.bezierCurveTo(4, 3.4, 4.4, 11.6, 10, 13); X.bezierCurveTo(15.6, 11.6, 16, 3.4, 10, 2.4); X.closePath();
    fillStroke(grad(10, 8, 6, '#ffb33b', '#fff3a0', '#e07800'));
    X.beginPath(); X.moveTo(10, 2.6); X.bezierCurveTo(7.4, 4.6, 7.4, 10.6, 10, 12.8); X.moveTo(10, 2.6); X.bezierCurveTo(12.6, 4.6, 12.6, 10.6, 10, 12.8);
    X.lineWidth = 0.3; X.strokeStyle = '#e07800'; X.stroke();
    dot(8.6, 7.4, 0.5); dot(11.4, 7.4, 0.5);
    arcLine(10, 8.6, 1.2, 0.35, Math.PI - 0.35, INK, 0.38);
    blush(7.6, 9, 0.6); blush(12.4, 9, 0.6);
    pot();
  }
  function zaubertulpe(cast) {
    stem(10);
    X.beginPath(); X.moveTo(5.4, 4.6); X.lineTo(7.6, 6.8); X.lineTo(10, 3.4); X.lineTo(12.4, 6.8); X.lineTo(14.6, 4.6); X.quadraticCurveTo(15.4, 12, 10, 12); X.quadraticCurveTo(4.6, 12, 5.4, 4.6); X.closePath();
    fillStroke(grad(10, 8, 6, '#a056dc', '#dcb3f7', '#6b2fa0'));
    shine(7.4, 7.4, 0.8, 1.4, 0.4, 0);
    dot(8.8, 8.4, 0.5); dot(11.2, 8.4, 0.5);
    if (cast) ell(10, 10.2, 0.8, 0.6, col('R')); else arcLine(10, 9.4, 1, 0.3, Math.PI - 0.3, INK, 0.35);
    stroke([[13.4, 12], [16.8, 6.8]], INK, 0.9); stroke([[13.4, 12], [16.8, 6.8]], '#5e463b', 0.5);
    poly(starPath(17, 6, 1.9, 0.85), grad(17, 6, 2, 'y', '#fff7c0', 'Y'));
    if (cast) [[19, 3.6], [19.4, 7.6], [15, 3.4], [18, 1.6]].forEach(([x, y], i) => ell(x, y, 0.5, 0.5, i % 2 ? '#ffffff' : '#ffe36b', false));
    pot();
  }
  function fledermaus() {
    X.beginPath(); X.moveTo(9, 10); X.quadraticCurveTo(4, 4, 0.6, 7); X.quadraticCurveTo(2, 9, 1.6, 11.2); X.quadraticCurveTo(3.4, 10.4, 4.4, 12.6); X.quadraticCurveTo(6, 11, 9, 13.2); X.closePath();
    fillStroke(grad(5, 9, 5, '#6b4fa0', '#a890d8', '#3a2860'));
    X.beginPath(); X.moveTo(11, 10); X.quadraticCurveTo(16, 4, 19.4, 7); X.quadraticCurveTo(18, 9, 18.4, 11.2); X.quadraticCurveTo(16.6, 10.4, 15.6, 12.6); X.quadraticCurveTo(14, 11, 11, 13.2); X.closePath();
    fillStroke(grad(15, 9, 5, '#6b4fa0', '#a890d8', '#3a2860'));
    poly([[7.8, 9], [7.4, 5.4], [9.6, 8]], '#6b4fa0'); poly([[10.4, 8], [12.6, 5.4], [12.2, 9]], '#6b4fa0');
    ball(10, 11.8, 3.6, 4, '#6b4fa0', '#a890d8', '#3a2860');
    ell(10, 13.4, 2, 2, '#c8b8e8', false);
    eye(8.7, 10.8, 1.1, -0.3, 0); eye(11.3, 10.8, 1.1, -0.3, 0);
    arcLine(10, 12.6, 0.9, 0.3, Math.PI - 0.3, INK, 0.33);
    poly([[9.2, 13.2], [9.8, 13.2], [9.5, 14]], '#ffffff', false); poly([[10.2, 13.2], [10.8, 13.2], [10.5, 14]], '#ffffff', false);
    blush(8, 12.6, 0.5); blush(12, 12.6, 0.5);
  }
  function schattenkatze() {
    X.beginPath(); X.moveTo(16, 14); X.bezierCurveTo(20, 13, 18, 8, 19, 6.6);
    X.lineWidth = 1.6; X.strokeStyle = INK; X.lineCap = 'round'; X.stroke(); X.lineWidth = 0.9; X.strokeStyle = '#3a3058'; X.stroke();
    [[8, 18.4], [10.6, 18.6], [13.4, 18.6], [15.6, 18.4]].forEach(([x, y]) => ball(x, y, 1.2, 0.9, '#3a3058', '#5e5088', '#1e1830'));
    ball(12, 14.4, 5, 3.6, '#3a3058', '#5e5088', '#1e1830');
    [[11, 13.4], [14, 15], [12.6, 16.4]].forEach(([x, y]) => poly(starPath(x, y, 0.8, 0.35), '#dcb3f7', false));
    poly([[3.6, 9], [3.8, 5.4], [6.2, 7.8]], '#3a3058'); poly([[6.8, 7.6], [8.8, 5.2], [9, 9]], '#3a3058');
    ball(6.2, 11, 3.8, 3.4, '#3a3058', '#5e5088', '#1e1830');
    ell(4.8, 10.4, 1.1, 1.2, '#ffe36b'); ell(4.7, 10.4, 0.35, 0.9, INK, false);
    ell(7.4, 10.4, 1, 1.1, '#ffe36b'); ell(7.3, 10.4, 0.32, 0.85, INK, false);
    ell(4.8, 12, 0.5, 0.4, '#ff8fbd', false);
    arcLine(5.2, 12.6, 0.7, 0.3, Math.PI - 0.3, '#ffffff', 0.3);
    stroke([[3.6, 12.2], [1.2, 11.8]], '#ffffff', 0.18); stroke([[3.6, 12.6], [1.2, 13.2]], '#ffffff', 0.18);
  }
  function truhe() {
    ball(6.4, 18.8, 1.5, 0.9, '#b0703a', '#d99a5a', '#6e4220'); ball(13.6, 18.8, 1.5, 0.9, '#b0703a', '#d99a5a', '#6e4220');
    X.beginPath(); X.rect(3, 10.6, 14, 7.6); fillStroke(grad(10, 14, 8, '#b0703a', '#d99a5a', '#6e4220'));
    stroke([[5.2, 10.8], [5.2, 18]], '#f2a900', 0.7); stroke([[14.8, 10.8], [14.8, 18]], '#f2a900', 0.7);
    poly([[3.2, 9.6], [16.8, 10], [16.8, 10.8], [3.2, 10.8]], INK, false);
    ell(9, 9.8, 1.1, 0.5, 'y', false); ell(11.4, 9.9, 0.9, 0.45, 'y', false);
    X.save(); X.translate(3, 9.6); X.rotate(-0.08);
    X.beginPath(); X.moveTo(-0.4, 0); X.quadraticCurveTo(7, -5.4, 14.4, 0); X.lineTo(14.4, -0.2); X.lineTo(-0.4, -0.2); X.closePath();
    fillStroke(grad(7, -2, 7, '#b0703a', '#d99a5a', '#6e4220'));
    stroke([[2.2, -1.6], [2.2, 0]], '#f2a900', 0.7); stroke([[11.8, -1.8], [11.8, 0]], '#f2a900', 0.7);
    X.restore();
    ell(2.6, 11.4, 1.4, 0.8, '#ff8fbd');
    eye(7, 13.8, 1.3, -0.5, 0); eye(10, 13.8, 1.2, -0.5, 0);
    ball(13, 13.6, 1.1, 1.3, 'y', '#fff7c0', 'Y'); ell(13, 13.8, 0.35, 0.5, INK, false);
    arcLine(8.4, 15.8, 1, 0.3, Math.PI - 0.3, INK, 0.35);
  }
  function eule() {
    ell(12.4, 30, 2, 0.9, '#ffb33b'); ell(19.6, 30, 2, 0.9, '#ffb33b');
    ball(7.4, 21.4, 3, 6.6, '#8a6e5e', '#b8a08e', '#5e463b', true, 0.2);
    ball(24.6, 21.4, 3, 6.6, '#8a6e5e', '#b8a08e', '#5e463b', true, -0.2);
    ball(16, 21.4, 8.6, 8.4, '#8a6e5e', '#b8a08e', '#5e463b');
    ell(15.6, 23.4, 5.6, 5.6, '#e8d8c0', false);
    [[13.4, 21.4], [16.6, 21.4], [15, 24], [12.6, 26.2], [17.6, 26.2]].forEach(([x, y]) => arcLine(x, y - 0.6, 0.9, 0.3, Math.PI - 0.3, '#b8a08e', 0.4));
    ball(15.4, 12, 8, 6.6, '#8a6e5e', '#b8a08e', '#5e463b');
    ell(12, 12, 3.2, 3.2, '#fff6dc', false); ell(18.8, 12, 3.2, 3.2, '#fff6dc', false);
    eye(12, 12, 2, -0.5, 0); eye(18.8, 12, 2, -0.5, 0);
    poly([[14.2, 14.2], [16.6, 14.2], [15.4, 16.8]], '#ffb33b');
    blush(10.2, 16, 0.9); blush(20.6, 16, 0.9);
    // Zauberhut
    poly([[8.6, 7.2], [22.2, 7.2], [18.6, 0.4]], grad(15, 4, 6, '#5b4fd6', '#a8a0ff', '#2f2690'));
    X.beginPath(); X.ellipse(15.4, 7.2, 8, 1.4, 0, 0, Math.PI * 2); fillStroke(grad(15, 7, 7, '#5b4fd6', '#a8a0ff', '#2f2690'));
    poly(starPath(14.4, 4.6, 1.3, 0.55), col('y'), false); poly(starPath(18.4, 3.2, 0.9, 0.4), col('y'), false);
    // Zauberstab
    stroke([[4.4, 27], [2.2, 18.6]], INK, 1); stroke([[4.4, 27], [2.2, 18.6]], '#5e463b', 0.55);
    poly(starPath(2, 17.4, 2, 0.9), grad(2, 17.4, 2, 'y', '#fff7c0', 'Y'));
  }

  // ---------- Kleinkram ----------
  function starPath(cx, cy, ro, ri) {
    const pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? ri : ro; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return pts;
  }
  const misc = {
    sun: [18, 18, () => {
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; poly([[9 + Math.cos(a - 0.22) * 5.2, 9 + Math.sin(a - 0.22) * 5.2], [9 + Math.cos(a) * 8, 9 + Math.sin(a) * 8], [9 + Math.cos(a + 0.22) * 5.2, 9 + Math.sin(a + 0.22) * 5.2]], col('Y')); }
      ball(9, 9, 5.4, 5.4, 'y', '#fff7c0', 'Y');
      dot(7.2, 8.2, 0.5); dot(10.8, 8.2, 0.5);
      arcLine(9, 9.4, 1.9, 0.35, Math.PI - 0.35, INK, 0.4);
      blush(6.2, 10.2, 0.8); blush(11.8, 10.2, 0.8);
    }],
    berry: [8, 8, () => { ball(4, 4.4, 2.7, 2.6, 'r', '#ff9aa8', 'R'); leaf(4, 1.9, 2, -0.6); shine(3, 3.5, 0.7, 0.45, 0.8); }],
    bubble: [12, 12, () => {
      X.beginPath(); X.arc(6, 6, 5, 0, Math.PI * 2);
      const g = X.createRadialGradient(4.5, 4, 0.5, 6, 6, 5.2); g.addColorStop(0, 'rgba(255,255,255,0.15)'); g.addColorStop(0.8, 'rgba(160,230,255,0.35)'); g.addColorStop(1, 'rgba(102,220,242,0.7)');
      X.fillStyle = g; X.fill(); X.lineWidth = 0.45; X.strokeStyle = col('c'); X.stroke();
      arcLine(6, 6, 3.6, Math.PI * 1.05, Math.PI * 1.45, '#ffffff', 0.6);
    }, true],
    bigbubble: [28, 28, () => {
      X.beginPath(); X.arc(14, 14, 13, 0, Math.PI * 2);
      const g = X.createRadialGradient(10, 9, 1, 14, 14, 13.5); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(0.8, 'rgba(160,230,255,0.28)'); g.addColorStop(1, 'rgba(102,220,242,0.65)');
      X.fillStyle = g; X.fill(); X.lineWidth = 0.6; X.strokeStyle = col('c'); X.stroke();
      arcLine(14, 14, 10, Math.PI * 1.08, Math.PI * 1.42, '#ffffff', 1.1);
      ell(20, 7, 0.9, 0.9, 'rgba(255,255,255,0.8)', false);
    }, true],
    carrot: [12, 16, () => {
      leaf(6, 4, 3.4, -Math.PI / 2 - 0.5); leaf(6, 4, 3.6, -Math.PI / 2); leaf(6, 4, 3.4, -Math.PI / 2 + 0.5);
      X.beginPath(); X.moveTo(2.6, 4.8); X.quadraticCurveTo(6, 3.4, 9.4, 4.8); X.quadraticCurveTo(8, 11, 6, 15.6); X.quadraticCurveTo(4, 11, 2.6, 4.8);
      const g = X.createLinearGradient(3, 0, 9, 0); g.addColorStop(0, '#ffc066'); g.addColorStop(0.6, col('o')); g.addColorStop(1, col('O'));
      fillStroke(g);
      stroke([[4.2, 7], [5.6, 7.3]], 'O', 0.3); stroke([[6.6, 9.2], [7.8, 9]], 'O', 0.3); stroke([[4.8, 11.2], [5.8, 11.4]], 'O', 0.3);
    }],
    heart: [9, 8, () => {
      X.beginPath(); X.moveTo(4.5, 7.4); X.bezierCurveTo(0, 4.6, 0.6, 0.4, 4.5, 2.6); X.bezierCurveTo(8.4, 0.4, 9, 4.6, 4.5, 7.4);
      fillStroke(grad(4.5, 4, 4, 'p', '#ffd0e3', 'r')); shine(3, 3, 0.8, 0.5, 0.7);
    }],
    leaf: [5, 5, () => leaf(0.4, 2.6, 4.2, -0.3)],
    hand: [14, 16, () => {
      X.beginPath(); X.roundRect ? X.roundRect(5, 0.8, 3, 9, 1.5) : X.rect(5, 0.8, 3, 9); fillStroke(col('s'));
      X.beginPath(); X.roundRect ? X.roundRect(2.6, 7.2, 9, 8, 3) : X.rect(2.6, 7.2, 9, 8); fillStroke(grad(7, 11, 5, 's', '#fff0de', 'S'));
      stroke([[5, 8], [5, 10]], 'S', 0.3); stroke([[7.5, 8], [7.5, 10]], 'S', 0.3); stroke([[10, 8.4], [10, 10]], 'S', 0.3);
      ell(6.5, 2, 0.8, 0.6, '#fff4ea', false);
    }],
    lock: [12, 14, () => {
      arcLine(6, 6, 3, Math.PI, 0, INK, 1.8); arcLine(6, 6, 3, Math.PI, 0, 'n', 1.1);
      X.beginPath(); X.roundRect ? X.roundRect(1.8, 6, 8.4, 7, 1.2) : X.rect(1.8, 6, 8.4, 7); fillStroke(grad(6, 9, 5, 'y', '#fff3a0', 'Y'));
      ell(6, 8.8, 0.9, 0.9, 'B', false); poly([[5.5, 9], [6.5, 9], [6.8, 11.2], [5.2, 11.2]], col('B'), false);
    }],
    shovel: [16, 16, () => {
      stroke([[13.6, 1.8], [7.6, 7.8]], INK, 1.7); stroke([[13.6, 1.8], [7.6, 7.8]], 'b', 1.1);
      X.beginPath(); X.moveTo(6.5, 6); X.quadraticCurveTo(10.5, 9, 9.5, 10.5); X.quadraticCurveTo(6, 15, 1.5, 14.5); X.quadraticCurveTo(1, 10, 6.5, 6);
      fillStroke(grad(6, 10, 5, 'n', '#f0f2f6', 'N'));
      shine(4.4, 11, 1, 0.4, 0.8, -0.8);
    }],
    star: [13, 13, () => { poly(starPath(6.5, 7, 6, 2.7), grad(6.5, 7, 6, 'y', '#fff7c0', 'Y')); shine(5, 5.6, 0.9, 0.5, 0.7); }],
    star0: [13, 13, () => poly(starPath(6.5, 7, 6, 2.7), grad(6.5, 7, 6, 'N', '#a2a7b4', 'd'))],
    flag: [10, 14, () => {
      stroke([[1.5, 1], [1.5, 13.6]], INK, 0.9); stroke([[1.5, 1], [1.5, 13.6]], 'B', 0.5);
      X.beginPath(); X.moveTo(1.9, 1.2); X.quadraticCurveTo(5.5, 0.6, 9.5, 3.4); X.quadraticCurveTo(5.5, 6.4, 1.9, 6.2); X.closePath(); fillStroke(grad(5, 3, 4, 'r', '#ff9aa8', 'R'));
    }],
    picnic: [20, 12, () => {
      X.save(); X.beginPath(); X.rect(1, 5, 18, 6); fillStroke('#ffffff'); X.clip();
      X.fillStyle = 'rgba(238,59,82,0.8)'; for (let x = 1; x < 20; x += 2.4) X.fillRect(x, 5, 1.2, 6); for (let y = 5.6; y < 11; y += 2.4) X.fillRect(1, y, 18, 1.2);
      X.restore();
      ball(5, 4, 2, 2, 'r', '#ff9aa8', 'R'); stroke([[5, 2.2], [5.6, 1]], 'B', 0.35);
      ball(10, 3.8, 2.2, 2, 'y', '#fff3a0', 'Y'); ball(15, 4.2, 2.6, 1.6, 'o', '#ffd08a', 'O');
    }]
  };

  // Definitionen: [Breite, Höhe, Zeichenfunktion, ohneKontur]
  const DEF = {
    schnapp: [20, 20, () => schnapp(false)], schnapp2: [20, 20, () => schnapp(true)],
    mampfi: [20, 20, () => mampfi(false)], mampfi2: [20, 20, () => mampfi(true)],
    blubber: [20, 20, () => blubber(false)], blubber2: [20, 20, () => blubber(true)],
    sonne: [20, 20, sonne], kaktus: [20, 20, kaktus],
    doppel: [20, 20, () => doppel(false)], doppel2: [20, 20, () => doppel(true)],
    kirsche: [20, 20, kirsche], atompilz: [20, 20, atompilz], schnecke: [20, 20, schnecke], hase: [20, 20, hase],
    maulwurf: [20, 20, maulwurf], mound: [20, 20, mound], raupe: [20, 20, raupe], schmetterling: [20, 20, schmetterling],
    waschbaer: [20, 20, waschbaer], dachs: [32, 32, dachs],
    mondblume: [20, 20, mondblume], igel: [20, 20, igel], igelball: [20, 20, igelball],
    eichhoernchen: [20, 20, eichhoernchen], ziege: [20, 20, ziege], baer: [32, 32, baer],
    frostblume: [20, 20, frostblume], pinguin: [20, 20, pinguin], pinguin2: [20, 20, pinguin2],
    robbe: [20, 20, () => robbe(true)], robbe2: [20, 20, () => robbe(false)], eisbaerkind: [20, 20, eisbaerkind], eisbaer: [32, 32, eisbaer],
    superblume: [20, 20, () => superblume(false)], superblume2: [20, 20, () => superblume(true)],
    ananaswerfer: [20, 20, () => ananaswerfer(false)], ananaswerfer2: [20, 20, () => ananaswerfer(true)],
    wasserbombe: [20, 20, wasserbombe], wasserpilz: [20, 20, wasserpilz],
    affe: [20, 20, affe], tukan: [20, 20, tukan], faultier: [20, 20, faultier], chamaeleon: [20, 20, chamaeleon], gorilla: [32, 32, gorilla],
    vulkan: [32, 32, () => vulkan(false)], vulkanaus: [32, 32, () => vulkan(true)],
    ananas: [12, 14, () => ananasFruit(6, 8.6, 1)],
    strahl: [14, 6, () => { const g = X.createLinearGradient(0, 0, 14, 0); g.addColorStop(0, 'rgba(255,240,120,0)'); g.addColorStop(0.6, '#fff09a'); g.addColorStop(1, '#ffffff'); X.fillStyle = g; X.beginPath(); X.ellipse(8, 3, 6, 1.6, 0, 0, Math.PI * 2); X.fill(); ell(12, 3, 1.6, 1.6, '#fffbe0', false); }, true],
    glutblume: [20, 20, glutblume], spritzlilie: [20, 20, () => spritzlilie(false)], spritzlilie2: [20, 20, () => spritzlilie(true)],
    salamander: [20, 20, salamander], lavaschnecke: [20, 20, lavaschnecke], kaefer: [20, 20, kaefer], drache: [32, 32, drache],
    glut: [12, 12, () => { flame(6, 5, 4, -Math.PI / 2, '#ffd93b', '#ff6a1f'); ball(6, 7, 3.8, 3.8, 'o', '#fff3a0', '#e8452e'); shine(4.8, 5.6, 1.2, 0.7, 0.8); }],
    glutstein: [14, 14, () => {
      ball(7, 8, 6, 5, '#4a383c', '#6e5a5e', '#2a1e22');
      [[[3, 6], [5.4, 8], [4.6, 10.4]], [[8, 4], [8.6, 7], [11, 8.4]], [[6.6, 11.6], [8.4, 9.6], [10.4, 11]]].forEach((pts) => { stroke(pts, '#ff9a1f', 0.9); stroke(pts, '#ffe36b', 0.35); });
      shine(4.6, 5.4, 1.4, 0.6, 0.35);
    }],
    tropfen: [8, 8, () => { X.beginPath(); X.moveTo(7.4, 4); X.quadraticCurveTo(3.4, 1, 1.4, 4); X.quadraticCurveTo(3.4, 7, 7.4, 4); X.closePath(); fillStroke(grad(4, 4, 3, '#8fdcff', '#ffffff', '#3a9be0')); }],
    perlmuschel: [20, 20, perlmuschel],
    schnappzz: [20, 20, () => { SLEEP = true; schnapp(false); SLEEP = false; }], sonnezz: [20, 20, () => { SLEEP = true; sonne(); SLEEP = false; }], kaktuszz: [20, 20, () => { SLEEP = true; kaktus(); SLEEP = false; }], seestern: [20, 20, () => seestern(false)], seestern2: [20, 20, () => seestern(true)],
    tintenfisch: [20, 20, tintenfisch], leuchtfisch: [20, 20, leuchtfisch],
    kugelfisch: [20, 20, () => kugelfisch(false)], kugelfisch2: [20, 20, () => kugelfisch(true)], krake: [32, 32, krake],
    perle: [12, 12, () => { ball(6, 6, 4.6, 4.6, '#ffffff', '#ffffff', '#c6cfee'); shine(4.6, 4.4, 1.4, 0.8, 0.9); ell(7.6, 8, 0.8, 0.6, '#ffe3ee', false); }],
    seesternwurf: [10, 10, () => poly(starPath(5, 5.2, 4.4, 2), grad(5, 5, 4, 'o', '#ffd08a', 'O'))],
    kokoskanone: [20, 20, () => kokoskanone(false)], kokoskanone2: [20, 20, () => kokoskanone(true)],
    krabbe: [20, 20, krabbe], moewe: [20, 20, () => moewe(true)], moewe2: [20, 20, () => moewe(false)],
    schildkroete: [20, 20, schildkroete], pirat: [32, 32, pirat],
    kokosnuss: [8, 8, () => { ball(4, 4, 3, 3, 'b', '#a8713b', '#4a2c14'); dot(3, 3.2, 0.4); dot(4.8, 3.2, 0.4); dot(3.9, 4.8, 0.4); }],
    kanonenkugel: [8, 8, () => { ball(4, 4, 3, 3, '#5a6070', '#9aa2b2', '#2a2e38'); shine(3, 2.8, 0.9, 0.5, 0.8); }],
    schneeflocke: [10, 10, () => {
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, dx = Math.cos(a) * 4.2, dy = Math.sin(a) * 4.2; stroke([[5 - dx, 5 - dy], [5 + dx, 5 + dy]], '#3c8fd0', 1.3); }
      for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, dx = Math.cos(a) * 4, dy = Math.sin(a) * 4; stroke([[5 - dx, 5 - dy], [5 + dx, 5 + dy]], '#ffffff', 0.6); }
      ell(5, 5, 1.1, 1.1, '#ffffff', false);
    }, true],
    eisblock: [20, 20, () => {
      X.beginPath(); X.roundRect ? X.roundRect(1.5, 1.5, 17, 18, 2.5) : X.rect(1.5, 1.5, 17, 18);
      const g = X.createLinearGradient(0, 0, 20, 20); g.addColorStop(0, 'rgba(230,248,255,0.65)'); g.addColorStop(1, 'rgba(120,190,240,0.55)');
      X.fillStyle = g; X.fill(); X.lineWidth = 0.6; X.strokeStyle = 'rgba(255,255,255,0.9)'; X.stroke();
      stroke([[4, 5], [8, 3.6]], 'rgba(255,255,255,0.9)', 0.7); stroke([[4, 8], [6, 7.2]], 'rgba(255,255,255,0.8)', 0.5); stroke([[13, 16], [16.4, 13]], 'rgba(255,255,255,0.7)', 0.5);
    }, true],
    // Welt 8–11
    ranke: [20, 20, () => ranke(false)], ranke2: [20, 20, () => ranke(true)],
    heuschrecke: [20, 20, heuschrecke], wuehlmaus: [20, 20, wuehlmaus], hirschkaefer: [20, 20, hirschkaefer], wildschwein: [32, 32, wildschwein],
    samen: [8, 8, () => { ball(4, 4.6, 2.6, 2.2, 'g', 'L', 'G'); arcLine(5.6, 2.4, 1, Math.PI, Math.PI * 2.2, 'G', 0.45); shine(3.2, 3.8, 0.7, 0.4, 0.7); }],
    unkraut: [14, 14, () => {
      ball(7, 12.4, 5.6, 1.6, '#6e4220', '#9a6a40', '#4a2a10');
      [[-0.9, 8], [-0.45, 10], [0.05, 11.4], [0.5, 9.6], [0.95, 7.8]].forEach(([a, l]) => leaf(7, 12, l, -Math.PI / 2 + a, 'E'));
      ell(3.2, 5.6, 1.1, 1.1, '#ffd93b'); ell(11, 5, 1, 1, '#ffffff');
      dot(6.1, 10.6, 0.45); dot(7.9, 10.6, 0.45);
    }],
    blitzblume: [20, 20, () => blitzblume(false)], blitzblume2: [20, 20, () => blitzblume(true)],
    frosch: [20, 20, frosch], wolkenschaf: [20, 20, wolkenschaf], hund: [20, 20, hund], donnerwolke: [32, 32, donnerwolke],
    blitz: [10, 10, () => bolt(5, 5, 1.1)],
    lolliblume: [20, 20, lolliblume], zuckerwerfer: [20, 20, () => zuckerwerfer(false)], zuckerwerfer2: [20, 20, () => zuckerwerfer(true)],
    ameise: [20, 20, ameise], gummibaer: [20, 20, gummibaer], naschkatze: [20, 20, naschkatze], koenigin: [32, 32, koenigin],
    zuckerstange: [10, 14, () => cane(6.4, 7.2, 1.1, 0)],
    bonbon: [12, 12, () => {
      poly([[3, 6], [0.6, 3.6], [0.6, 8.4]], '#ff8fbd'); poly([[9, 6], [11.4, 3.6], [11.4, 8.4]], '#ff8fbd');
      ball(6, 6, 3.6, 3.2, '#ee3b52', '#ff9aa8', '#9c1b35');
      stroke([[4.6, 3.4], [7.4, 8.6]], '#ffffff', 0.6); shine(4.6, 4.8, 0.9, 0.5, 0.8);
    }],
    laterne: [20, 20, laterne], zaubertulpe: [20, 20, () => zaubertulpe(false)], zaubertulpe2: [20, 20, () => zaubertulpe(true)],
    fledermaus: [20, 20, fledermaus], schattenkatze: [20, 20, schattenkatze], truhe: [20, 20, truhe], eule: [32, 32, eule],
    kristall: [12, 12, () => {
      poly([[6, 1], [10, 4.4], [6, 11], [2, 4.4]], grad(6, 5, 5, '#8fe8ff', '#ffffff', '#5b4fd6'));
      stroke([[2, 4.4], [10, 4.4]], '#ffffff', 0.35); stroke([[6, 1], [4.4, 4.4], [6, 11]], 'rgba(255,255,255,0.7)', 0.25); stroke([[6, 1], [7.6, 4.4], [6, 11]], 'rgba(255,255,255,0.5)', 0.25);
    }],
    kristallstein: [14, 14, () => {
      ball(7, 12.4, 5.6, 1.6, '#4a4060', '#6e6488', '#2a2440');
      [[4, 12, 1.8, 6, -0.35], [7, 12.2, 2.3, 9.4, 0], [10.2, 12, 1.8, 6.6, 0.4]].forEach(([x, y, w, h, r]) => {
        X.save(); X.translate(x, y); X.rotate(r);
        poly([[-w, 0], [-w, -h + w], [0, -h], [w, -h + w], [w, 0]], grad(0, -h / 2, h / 2, '#a8f0ff', '#ffffff', '#7a5ae0'));
        X.restore();
      });
    }],
    mond: [18, 18, () => {
      ball(9, 9, 7, 7, '#fff6c4', '#ffffff', '#e8cf6a');
      ell(5.6, 6.4, 1.3, 1.1, '#efdc8a', false); ell(12.4, 12, 1.1, 0.9, '#efdc8a', false); ell(11.6, 5, 0.7, 0.6, '#efdc8a', false);
      arcLine(6.8, 9, 0.9, 0.2, Math.PI - 0.2, INK, 0.38); arcLine(11.2, 9, 0.9, 0.2, Math.PI - 0.2, INK, 0.38);
      arcLine(9, 11, 1.3, 0.4, Math.PI - 0.4, INK, 0.38);
      blush(5.4, 11, 0.8); blush(12.6, 11, 0.8);
    }]
  };
  Object.assign(DEF, misc);

  const STEPS = [6, 10, 16, 24, 36];
  const pickR = (want) => { for (const s of STEPS) if (s >= want) return s; return STEPS[STEPS.length - 1]; };

  function render(name, R) {
    const d = DEF[name];
    const uw = d[0] + PAD * 2, uh = d[1] + PAD * 2;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(uw * R); cv.height = Math.ceil(uh * R);
    const art = document.createElement('canvas'); art.width = cv.width; art.height = cv.height;
    X = art.getContext('2d');
    X.setTransform(R, 0, 0, R, PAD * R, PAD * R);
    d[2]();
    const cx = cv.getContext('2d');
    if (!d[3]) {
      // Comic-Kontur: Silhouette rundherum versetzt dunkel darunter
      const sil = document.createElement('canvas'); sil.width = cv.width; sil.height = cv.height;
      const sx = sil.getContext('2d');
      const o = OUT * R;
      for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; sx.drawImage(art, Math.cos(a) * o, Math.sin(a) * o); }
      sx.globalCompositeOperation = 'source-in'; sx.fillStyle = INK; sx.fillRect(0, 0, sil.width, sil.height);
      cx.drawImage(sil, 0, 0);
    }
    cx.drawImage(art, 0, 0);
    cv.uw = uw; cv.uh = uh; cv.pad = PAD;
    X = null;
    return cv;
  }

  const cache = {}, wcache = {};
  // want = gewünschte Gerätepixel pro Einheit
  function get(name, want) {
    if (!DEF[name]) return null;
    const R = pickR(want || 10), key = name + '@' + R;
    if (!cache[key]) cache[key] = render(name, R);
    return cache[key];
  }
  // Weiße Silhouette (für Treffer-Blinken)
  function white(name, want) {
    const src = get(name, want); if (!src) return null;
    const key = name + '@' + src.width;
    if (!wcache[key]) {
      const cv = document.createElement('canvas'); cv.width = src.width; cv.height = src.height;
      const cx = cv.getContext('2d'); cx.drawImage(src, 0, 0);
      cx.globalCompositeOperation = 'source-in'; cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height);
      cv.uw = src.uw; cv.uh = src.uh; cv.pad = src.pad;
      wcache[key] = cv;
    }
    return wcache[key];
  }
  return { get, white, names: Object.keys(DEF), P };
})();
