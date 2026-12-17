// 실험 장면. 마을과 같은 그림을 레이어로 겹친다. 위치는 720 x 380 기준 좌표이다.
// out이 null이면 아직 실험하지 않은 상태로, 결과를 드러내지 않는다.
window.SCENES = (function () {
  var W = 720, H = 380, IMG = 'images/app/';

  function rep(n, fn) { var s = ''; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function pct(v, all) { return (v / all * 100).toFixed(3) + '%'; }
  function at(x, y, w, h, cls, body, style) {
    return '<div class="s-item ' + cls + '" style="left:' + pct(x, W) + ';top:' + pct(y, H) + ';width:' + pct(w, W) + ';height:' + pct(h, H) + ';' + (style || '') + '">' + body + '</div>';
  }
  function img(name) { return '<img src="' + IMG + name + '" alt="" decoding="sync" draggable="false">'; }
  function art(body) { return '<svg class="s-art" viewBox="0 0 720 380">' + body + '</svg>'; }
  function scene(label, body) { return '<div class="s-scene" role="img" aria-label="' + label + '">' + body + '</div>'; }
  var MEADOW = '<img class="s-bg" src="' + IMG + 'lab_meadow.jpg" alt="" decoding="sync">';

  function house(x, y, w, lit) {
    var h = w * 625 / 752;
    return (lit ? at(x - w * 0.35, y - h * 1.35, w * 1.7, h * 1.75, 's-glow', '') : '') + at(x, y - h, w, h, 's-house', img('house_basic.png'));
  }

  // 전기가 오지 않으면 창문이 어둡고, 전기가 오면 불이 켜진다.
  function lights(x, y, w, lit) {
    var h = w * 625 / 752;
    return at(x, y - h, w, h, lit ? 's-lit' : '', '<svg viewBox="0 0 752 625">' + window.VILLAGE.PANES.map(function (p) {
      function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      return '<path d="M' + p.join('L') + 'Z" fill="' + (lit ? '#ffe069' : '#43586b') + '"/><path d="M' + mid(p[0], p[1]) + 'L' + mid(p[2], p[3]) + 'M' + mid(p[1], p[2]) + 'L' + mid(p[3], p[0]) + '" stroke="' + (lit ? '#c08f2e' : '#8a7a5c') + '" stroke-width="5"/>';
    }).join('') + '</svg>');
  }
  function wire(d) {
    return '<path d="' + d + '" transform="translate(0 4)" fill="none" stroke="#24401a" stroke-opacity=".35" stroke-width="5"/><path d="' + d + '" fill="none" stroke="#33424d" stroke-width="4" stroke-linecap="round"/>';
  }

  function sunArt(sun) {
    var s = '<defs><radialGradient id="s-sun" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff3a6"/><stop offset=".55" stop-color="#ffcf3d"/><stop offset="1" stop-color="#f59f1c"/></radialGradient>' +
      '<radialGradient id="s-halo"><stop offset=".3" stop-color="#fff2a8" stop-opacity=".9"/><stop offset="1" stop-color="#fff2a8" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="s-cloud" cx=".4" cy=".25" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="' + (sun ? '#f4f8fb' : '#dfe6ec') + '"/><stop offset="1" stop-color="' + (sun ? '#c9d8e4' : '#a3b1bd') + '"/></radialGradient></defs>';
    s += '<g transform="translate(150 98)"><circle r="' + [60, 90, 140][sun] + '" fill="url(#s-halo)"/>' +
      rep(12, function (i) { return '<path transform="rotate(' + i * 30 + ')" d="M0 -50V' + -(56 + sun * 13) + '" stroke="#f9b233" stroke-width="' + (5 + sun * 2) + '" stroke-linecap="round"/>'; }) +
      '<circle r="38" fill="url(#s-sun)"/></g>';
    function cloud(x, y, k) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')" fill="url(#s-cloud)"><ellipse cx="44" cy="16" rx="62" ry="17"/><circle r="23" cy="4"/><circle cx="34" cy="-13" r="32"/><circle cx="70" cy="-4" r="26"/><circle cx="94" cy="8" r="18"/></g>';
    }
    if (sun === 1) s += cloud(168, 122, 0.75);
    if (sun === 0) s += cloud(104, 106, 1.25) + cloud(330, 62, 0.9) + cloud(520, 92, 1);
    return s;
  }

  function solar(c, out) {
    var day = c.time === 1, lit = out > 0, y = 352;
    var b = MEADOW;
    if (day) b += '<div class="s-tint" style="opacity:' + [0.55, 0.16, 0][c.sun] + '"></div>';
    b += art(wire('M418 318Q470 352 552 334'));
    b += at(150, 178, 290, 169, 's-solar', img('solar_panel.png') + (day ? window.VILLAGE.glintArt() : ''), '--sun:' + (day ? [0.15, 0.6, 1.3][c.sun] : 0));
    b += house(540, y, 150, lit);
    if (!day) b += '<div class="s-night"></div>';
    b += lights(540, y, 150, lit);
    b += art(day ? sunArt(c.sun) :
      '<defs><radialGradient id="s-moon" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffdf0"/><stop offset="1" stop-color="#e3d9a6"/></radialGradient><mask id="s-cres"><rect x="-50" y="-50" width="100" height="100" fill="#fff"/><circle cx="15" cy="-9" r="28" fill="#000"/></mask></defs>' +
      '<g transform="translate(150 78)"><circle r="32" fill="url(#s-moon)" mask="url(#s-cres)"/></g>' +
      [[60, 50], [260, 40], [340, 84], [430, 34], [560, 58], [650, 36], [490, 96], [225, 104]].map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 2 ? 1.8 : 2.6) + '" fill="#fff"/>'; }).join(''));
    return scene('태양 전지판과 집. ' + (day ? '낮, 햇빛 ' + ['약함', '보통', '강함'][c.sun] : '밤') + '. 집에 불이 ' + (lit ? '켜졌어요' : '꺼져 있어요'), b);
  }

  function wind(c, out) {
    var lit = out > 0, h = 226, w = h * 257 / 911, x = 285, base = 338, r = h, y = 352;
    var speed = out ? [0, 5, 2.4, 1][c.wind] : 0;
    var b = MEADOW + art(wire('M300 336Q430 366 552 334'));
    b += at(x - w / 2, base - h, w, h, 's-tower', img('wind_tower.png') +
      '<span class="v-rotor" style="width:' + r / w * 100 + '%;height:' + r / h * 100 + '%;left:' + (0.4 - r / w / 2) * 100 + '%;top:' + (0.085 - r / h / 2) * 100 + '%"><span class="s-blades' + (speed ? ' spin" style="animation-duration:' + speed + 's' : '') + '">' + img('wind_rotor.png') + '</span></span>');
    b += house(540, y, 150, lit) + lights(540, y, 150, lit);
    b += art(rep(c.wind * 3, function (i) {
      var gy = 40 + i * 27, gx = 20 + (i * 197) % 470;
      return '<path class="gust" style="animation-delay:' + (i % 4) * -0.4 + 's" d="M' + gx + ' ' + gy + 'h' + (60 + c.wind * 24) + 'q18 0 18-11q0-10-11-9" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="' + (2 + c.wind) + '" stroke-linecap="round"/>';
    }));
    return scene('풍력 발전기와 집. 바람 ' + ['없음', '약함', '보통', '셈'][c.wind] + '. 집에 불이 ' + (lit ? '켜졌어요' : '꺼져 있어요'), b);
  }

  // 댐 그림(1661 x 947)을 댐 몸체와 발전소로 나누어, 높이 차에 따라 몸체의 크기만 바꾼다.
  function dam(size, jointX, baseY, cls, body) {
    var k = size / 1661;
    return at(jointX - 1190 * k, baseY - 870 * k, size, 947 * k, cls, body);
  }
  // 마을 배경의 바위 절벽(원본 y 175~345)만 늘려서 위쪽 호수를 높인다.
  function slice(from, to, y, h) {
    var sy = h / (to - from);
    return at(0, y, W, h + 0.6, 's-slice', '<img src="' + IMG + 'village_base.jpg" alt="" decoding="sync" style="width:' + pct(2000 * 0.78, W) + ';height:' + pct(1125 * sy, h + 0.6) + ';top:' + pct(-from * sy, h + 0.6) + '">');
  }

  function water(c, out) {
    var run = out !== null, lit = out > 0, foot = 290, y = 374;
    var cliff = [154, 199, 245][c.height], size = [375, 470, 560][c.height];
    var lake = foot - cliff, up = lake / 0.78;
    var b = slice(175 - up, 175, 0, lake) + slice(175, 345, lake, cliff) + slice(345, 345 + (H - foot) / 0.78, foot, H - foot);
    b += dam(size, 400, 305, 's-dambody', img('hydro_dam.png') + '<canvas class="s-spill" data-amount="' + c.amount + '" data-height="' + c.height + '"' + (run ? ' data-run="1"' : '') + '></canvas>');
    b += dam(420, 400, 312, 's-plant', img('hydro_dam.png'));
    b += art(wire('M498 284Q520 346 600 348')) + house(588, y, 118, lit) + lights(588, y, 118, lit);
    // 호수 물의 높이와 물이 떨어지는 곳 사이의 높이 차
    var top = 305 - 620 * size / 1661, low = 302, mx = 560, my = (top + low) / 2;
    b += art('<defs><linearGradient id="s-st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7fafb"/><stop offset="1" stop-color="#b7c5cd"/></linearGradient></defs>' +
      '<g stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"><path d="M446 ' + top + 'H' + (mx + 14) + 'M520 ' + low + 'H' + (mx + 14) + 'M' + mx + ' ' + top + 'V' + low + '"/></g>' +
      '<g stroke="#1d3557" stroke-width="3" stroke-linecap="round" fill="none"><path stroke-dasharray="7 7" d="M446 ' + top + 'H' + (mx + 14) + 'M520 ' + low + 'H' + (mx + 14) + '"/><path d="M' + mx + ' ' + (top + 3) + 'V' + (low - 3) + 'm-7 -9l7 9l7 -9M' + (mx - 7) + ' ' + (top + 12) + 'l7 -9l7 9"/></g>' +
      '<rect x="' + (mx - 38) + '" y="' + (my - 16) + '" width="76" height="32" rx="8" fill="#fff"/><text x="' + mx + '" y="' + (my + 7) + '" text-anchor="middle" font-size="19" font-weight="800" fill="#1d3557">높이 차</text>' +
      // 발전소 안의 수차
      '<g transform="translate(656 74)"><circle r="56" fill="#fff"/><circle r="50" fill="#cfe9ee"/>' +
      '<g' + (run ? ' class="spin" style="animation-duration:' + Math.max(0.7, 5 - out * 0.48) + 's"' : '') + '>' +
      rep(8, function (i) { return '<path transform="rotate(' + i * 45 + ')" d="M-6 -8C-13 -22 -9 -36 4 -42C9 -30 8 -18 6 -8Z" fill="url(#s-st)" stroke="#7d919c" stroke-width="1.5"/>'; }) +
      '<circle r="12" fill="#f2b92e" stroke="#c98d14" stroke-width="2"/></g><rect x="-32" y="46" width="64" height="28" rx="8" fill="#1d3557"/><text y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">수차</text></g>');
    return scene('댐에 모인 물이 내려와 발전소의 수차를 돌리고 집에 전기를 보내는 모습. 물의 양 ' + ['적음', '보통', '많음'][c.amount] + ', 높이 차 ' + ['작음', '보통', '큼'][c.height] + '. 집에 불이 ' + (lit ? '켜졌어요' : '꺼져 있어요'), b);
  }

  // 화면에 그린 뒤 방류수를 움직인다. 돌려주는 함수를 부르면 멈춘다.
  function start(root, motion) {
    var cv = root.querySelector('.s-spill'), raf = 0, last = 0;
    root.classList.toggle('v-still', !motion);
    if (!cv) return function () {};
    var flow = window.DAMWATER.create(cv), amount = [0.2, 0.6, 1][cv.dataset.amount], rate = 0.8 + cv.dataset.height * 0.35;
    flow.ready(function () { flow.draw(0, amount); });
    function frame(ms) {
      raf = requestAnimationFrame(frame);
      if (ms - last < 30) return;
      flow.draw(Math.min(0.1, (ms - last) / 1000), amount, rate); last = ms;
    }
    if (motion && cv.dataset.run) raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  }

  return { solar: solar, wind: wind, water: water, start: start };
})();
