// 움직이는 마을. 배경, 건물, 움직이는 부품, 낮밤, 불빛, 날씨를 각각 다른 레이어로 올린다.
// 위치는 모두 배경 그림(1672 x 941) 기준 좌표이다.
window.VILLAGE = (function () {
  var W = 1672, H = 941, IMG = 'images/app/', K = 0.5; // K: 캔버스 해상도 배율
  var DAY = 40, NIGHT = 20;

  // 날씨마다 실험 ②의 조건 값(content.js의 options 순서). 언덕 바람은 보통, 물은 높이 차가 크고 양이 적은 마을이다.
  var WEATHER = [
    { id: 'clear', name: '맑음', sun: 2, wind: 2, amount: 0 },
    { id: 'cloudy', name: '흐림', sun: 0, wind: 1, amount: 0 },
    { id: 'rain', name: '비', sun: 0, wind: 2, amount: 2 },
    { id: 'windy', name: '바람 강함', sun: 1, wind: 3, amount: 0 }
  ];
  var TURBINES = [[1312, 226, 150, 0], [1438, 252, 150, 0.35], [1566, 282, 150, 0.7]];
  var DAM = [62, 96, 440, 251];

  var HOUSES = [[575, 698, 172], [850, 732, 196], [1330, 706, 182]];

  // 주택 그림(752 x 625) 안의 창문 위치
  var PANES = [
    [[231, 249], [270, 253], [270, 316], [231, 310]], [[97, 358], [139, 364], [139, 434], [97, 428]],
    [[389, 406], [435, 411], [435, 488], [389, 482]], [[586, 233], [613, 225], [613, 296], [586, 307]],
    [[528, 402], [559, 389], [559, 468], [528, 482]], [[634, 360], [664, 348], [664, 425], [634, 438]],
    [[224, 420], [244, 422], [244, 468], [224, 466]], [[252, 423], [271, 425], [271, 470], [252, 469]]
  ];

  function outputs(time, w) {
    var M = window.MODEL;
    return {
      solar: M.output('solar', { time: time, sun: w.sun }),
      wind: M.output('wind', { wind: w.wind }),
      water: M.output('water', { amount: w.amount, height: 2 })
    };
  }

  function caption(station, time, w) {
    var night = time === 0;
    if (!station) return night ? '밤이 되었어요. 전기가 없어 마을이 캄캄해요.' : '발전소를 지으면 집에 불이 켜져요.';
    if (station === 'solar') {
      if (night) return '밤이 되어 태양광 발전이 멈췄어요. 집의 불도 꺼졌어요.';
      return w.sun === 2 ? '햇빛이 강해서 태양광 발전이 활발해요.' : w.sun === 1 ? '햇빛이 보통이라 전기를 조금 덜 만들어요.' : '구름이 햇빛을 가려 태양광 발전이 줄었어요.';
    }
    if (station === 'wind') return ['', '바람이 약해서 날개가 천천히 돌아요.', '바람이 보통 세기로 불어 날개가 돌고 있어요.', '바람이 세져서 날개가 빠르게 돌아요.'][w.wind];
    if (station === 'water') return w.amount === 2 ? '비가 와서 물이 많아졌어요. 쏟아지는 물도 세졌어요.' : '물의 양이 적어서 물이 조금씩 쏟아져요.';
    if (night) return '밤에는 태양광이 멈추지만, 바람과 물로 전기를 만들어요.';
    return { clear: '햇빛, 바람, 물로 함께 전기를 만들어요.', cloudy: '구름이 끼어 태양광은 줄었지만, 바람과 물이 도와요.', rain: '햇빛은 약하지만, 비와 바람으로 전기를 만들어요.', windy: '바람이 세져서 풍력 발전이 활발해요.' }[w.id];
  }

  function box(x, y, w, h, cls, body) {
    return '<div class="v-item ' + cls + '" style="left:' + x / W * 100 + '%;top:' + y / H * 100 + '%;width:' + w / W * 100 + '%;height:' + h / H * 100 + '%">' + body + '</div>';
  }
  function img(name) { return '<img src="' + IMG + name + '" alt="" draggable="false">'; }

  // 패널 위로만 지나가는 햇빛 반짝임
  function glintArt() {
    return '<svg viewBox="0 0 954 555"><defs><linearGradient id="v-gl"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<clipPath id="v-pn"><path d="M178 102L345 133L212 345L43 305ZM370 141L541 174L410 389L234 351ZM565 181L746 218L616 441L434 404ZM728 82L909 117L794 331L725 310L746 215L668 198Z"/></clipPath></defs>' +
      '<g clip-path="url(#v-pn)"><path class="v-glint" d="M0 0H170L-60 555H-230Z" fill="url(#v-gl)"/></g></svg>';
  }
  function windowsArt() {
    return '<svg viewBox="0 0 752 625">' + PANES.map(function (p) {
      function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
      var t = mid(p[0], p[1]), r = mid(p[1], p[2]), b = mid(p[2], p[3]), l = mid(p[3], p[0]);
      return '<path d="M' + p.join('L') + 'Z" fill="#ffd864"/><path d="M' + t + 'L' + b + 'M' + l + 'L' + r + '" stroke="#b98a35" stroke-width="5"/>';
    }).join('') + '</svg>';
  }

  function markup(station) {
    var has = function (m) { return station === m || station === 'mix'; };
    var s = '<img class="v-base" src="' + IMG + 'village_base.jpg" alt=""><canvas class="v-water"></canvas><div class="v-shade"><i></i><i></i></div>';
    if (has('solar')) s += box(590, 112, 344, 200, 'v-station v-solar', img('solar_panel.png') + glintArt());
    if (has('water')) s += box(DAM[0], DAM[1], DAM[2], DAM[3], 'v-station v-dam', img('hydro_dam.png') + '<canvas class="v-spill"></canvas>');
    if (has('wind')) TURBINES.forEach(function (t) {
      var h = t[2], w = h * 257 / 911, r = h * 1.02;
      s += box(t[0] - w / 2, t[1] - h, w, h, 'v-station v-tower', img('wind_tower.png') +
        '<span class="v-rotor" style="width:' + r / w * 100 + '%;height:' + r / h * 100 + '%;left:' + (0.4 - r / w / 2) * 100 + '%;top:' + (0.085 - r / h / 2) * 100 + '%">' + img('wind_rotor.png') + '</span>');
    });
    HOUSES.forEach(function (p) { var h = p[2] * 625 / 752; s += box(p[0] - p[2] / 2, p[1] - h, p[2], h, 'v-house', img('house_basic.png')); });
    s += '<div class="v-cloudy"></div><div class="v-night"></div><div class="v-lights">';
    HOUSES.forEach(function (p) { var h = p[2] * 625 / 752; s += box(p[0] - p[2] / 2, p[1] - h, p[2], h, '', windowsArt()); });
    if (has('water')) s += box(DAM[0], DAM[1], DAM[2], DAM[3], '', '<svg viewBox="0 0 1661 947"><path d="M1226 598L1286 603V692L1226 686ZM1398 608L1457 607V703L1398 697ZM1509 600L1536 592V680L1509 689ZM1549 572L1579 563V648L1549 658Z" fill="#ffd864"/></svg>');
    return s + '</div><canvas class="v-fx"></canvas>';
  }

  // opts: { station, motion, build, label(el), caption(el) }
  function mount(root, opts) {
    var station = opts.station, motion = opts.motion, dead = false, raf = 0, last = 0;
    var clock = 0, cycle = 0, time = 1, w = WEATHER[0], out = outputs(1, w), fixed = false;
    root.innerHTML = markup(station);
    root.setAttribute('role', 'img');
    root.setAttribute('aria-label', '에너지 마을. ' + (station ? '발전소와 집 세 채가 있어요.' : '집 세 채가 있고 아직 발전소가 없어요.'));
    var water = root.querySelector('.v-water'), fx = root.querySelector('.v-fx');
    [water, fx].forEach(function (c) { c.width = W * K; c.height = H * K; });
    var wg = water.getContext('2d'), fg = fx.getContext('2d');
    var mask = new Image(); mask.src = IMG + 'water_mask.png';

    var rotors = [].map.call(root.querySelectorAll('.v-rotor'), function (el, i) {
      var a = el.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 1000, iterations: Infinity });
      a.currentTime = TURBINES[i][3] * 1000; a.playbackRate = 0;
      return { a: a, v: 0, k: 1 - i * 0.08 };
    });

    function apply() {
      out = outputs(time, w);
      var power = !station ? 0 : station === 'mix' ? out.solar + out.wind + out.water : out[station];
      root.dataset.time = time ? 'day' : 'night';
      root.dataset.weather = w.id;
      root.dataset.power = power > 0 ? 'on' : 'off';
      root.style.setProperty('--sun', out.solar / window.MODEL.MAX);
      opts.label.textContent = (time ? '낮' : '밤') + ' · ' + w.name;
      opts.caption.textContent = caption(station, time, w);
    }
    function tick(dt) {
      clock += dt;
      var t = clock < DAY ? 1 : 0;
      if (clock >= DAY + NIGHT) {
        clock = 0; cycle++; t = 1;
        var next = WEATHER.filter(function (x) { return x !== w; });
        w = next[Math.floor(Math.random() * next.length)]; time = 1; apply();
      } else if (t !== time) { time = t; apply(); }
    }

    // ---------- 물과 날씨 ----------
    var PATH = [[165, 305], [205, 350], [250, 400], [285, 450], [300, 520], [295, 600], [275, 680], [230, 745], [245, 815], [330, 880], [470, 945]];
    function along(t) {
      var n = (PATH.length - 1) * t, i = Math.min(PATH.length - 2, Math.floor(n)), f = n - i, a = PATH[i], b = PATH[i + 1];
      return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[1] - a[1], b[0] - a[0])];
    }
    function many(n, fn) { var a = []; for (var i = 0; i < n; i++) a.push(fn(i)); return a; }
    var R = Math.random;
    var waves = many(54, function () { return { t: R(), o: (R() - 0.5) * 190, l: 10 + R() * 20, s: 0.8 + R() * 0.5 }; });
    var lake = many(16, function () { return { x: 100 + R() * 360, y: 25 + R() * 130, l: 14 + R() * 26, p: R() * 6.28 }; });
    var glints = many(34, function (i) { var q = i < 12 ? [100 + R() * 360, 25 + R() * 130] : along(R()); return { x: q[0] + (i < 12 ? 0 : (R() - 0.5) * 170), y: q[1], p: R() * 6.28, s: 1.2 + R() * 1.6 }; });
    var rain = many(130, function () { return { x: R() * W, y: R() * H, s: 0.8 + R() * 0.5 }; });
    var gusts = many(9, function () { return { x: R() * W, y: 60 + R() * 620, l: 90 + R() * 120, s: 0.8 + R() * 0.6 }; });

    function drawWater(now, dt) {
      var flow = w.amount === 2 ? 0.075 : 0.04, dim = time ? 1 : 0.45;
      wg.setTransform(K, 0, 0, K, 0, 0); wg.clearRect(0, 0, W, H);
      wg.strokeStyle = '#e9fbff'; wg.lineCap = 'round'; wg.lineWidth = 3;
      waves.forEach(function (p) {
        p.t += dt * flow * p.s; if (p.t > 1) { p.t = 0; p.o = (R() - 0.5) * 190; }
        var q = along(p.t);
        wg.save(); wg.translate(q[0] - Math.sin(q[2]) * p.o, q[1] + Math.cos(q[2]) * p.o * 0.6);
        wg.globalAlpha = 0.5 * dim * Math.min(1, Math.min(p.t, 1 - p.t) * 12);
        wg.beginPath(); wg.moveTo(-p.l, 0); wg.quadraticCurveTo(0, 5 + 3 * Math.sin(now * 2 + p.o), p.l, 0); wg.stroke(); wg.restore();
      });
      wg.lineWidth = 2.5;
      lake.forEach(function (p) {
        var x = p.x + Math.sin(now * 0.4 + p.p) * 10;
        wg.globalAlpha = (0.18 + 0.2 * Math.sin(now * 0.9 + p.p)) * dim;
        if (wg.globalAlpha > 0.02) { wg.beginPath(); wg.moveTo(x - p.l, p.y); wg.lineTo(x + p.l, p.y); wg.stroke(); }
      });
      wg.fillStyle = '#fff';
      var shine = time ? 0.25 + 0.75 * w.sun / 2 : 0.35;
      glints.forEach(function (p) {
        var a = Math.pow(Math.max(0, Math.sin(now * p.s + p.p)), 6) * shine; if (a < 0.03) return;
        var r = 3 + 7 * a; wg.globalAlpha = a;
        wg.beginPath(); wg.moveTo(p.x, p.y - r); wg.quadraticCurveTo(p.x, p.y, p.x + r, p.y); wg.quadraticCurveTo(p.x, p.y, p.x, p.y + r); wg.quadraticCurveTo(p.x, p.y, p.x - r, p.y); wg.quadraticCurveTo(p.x, p.y, p.x, p.y - r); wg.fill();
      });
      wg.globalAlpha = 1;
      if (mask.complete && mask.naturalWidth) { wg.globalCompositeOperation = 'destination-in'; wg.drawImage(mask, 0, 0, W, H); wg.globalCompositeOperation = 'source-over'; }
      else wg.clearRect(0, 0, W, H);
    }

    var spill = root.querySelector('.v-spill'), flow = spill && window.DAMWATER.create(spill);
    function drawSpill(dt) { if (flow) flow.draw(dt, out.water / window.MODEL.MAX); }
    if (flow && !motion) flow.ready(function () { if (!dead) flow.draw(0, out.water / window.MODEL.MAX); });

    function drawFx(now, dt) {
      fg.setTransform(K, 0, 0, K, 0, 0); fg.clearRect(0, 0, W, H);
      var dim = time ? 1 : 0.5;
      if (w.id === 'rain') {
        fg.strokeStyle = '#eaf6ff'; fg.lineWidth = 2; fg.globalAlpha = 0.5 * (time ? 1 : 0.7); fg.beginPath();
        rain.forEach(function (p) {
          p.y += dt * 1150 * p.s; p.x -= dt * 190 * p.s; if (p.y > H) { p.y = -30; p.x = R() * (W + 200); }
          fg.moveTo(p.x, p.y); fg.lineTo(p.x - 5, p.y + 30);
        });
        fg.stroke();
      }
      if (w.id === 'windy') {
        fg.strokeStyle = '#fff'; fg.lineWidth = 3; fg.lineCap = 'round';
        gusts.forEach(function (p) {
          p.x += dt * 620 * p.s; if (p.x > W + 100) { p.x = -300; p.y = 60 + R() * 620; }
          fg.globalAlpha = 0.5 * dim; fg.beginPath(); fg.moveTo(p.x, p.y); fg.bezierCurveTo(p.x + p.l * 0.4, p.y - 14, p.x + p.l * 0.6, p.y + 12, p.x + p.l, p.y); fg.stroke();
        });
      }
      fg.globalAlpha = 1;
    }

    function frame(ms) {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      if (ms - last < 30) return; // 초당 약 30장이면 충분히 부드럽고 배터리를 아낀다
      var dt = Math.min(0.1, (ms - last) / 1000); last = ms;
      if (!fixed) tick(dt);
      rotors.forEach(function (r) {
        var goal = [0, 0.14, 0, 0, 0.34, 0, 0, 0, 0, 0.85][out.wind] * r.k;
        r.v += (goal - r.v) * Math.min(1, dt * 1.2); r.a.playbackRate = r.v;
      });
      drawWater(ms / 1000, dt); drawFx(ms / 1000, dt); drawSpill(dt);
    }

    root.classList.toggle('v-still', !motion);
    apply();
    if (motion) {
      if (opts.build) [].forEach.call(root.querySelectorAll('.v-station'), function (el, i) {
        el.animate([
          { opacity: 0, transform: 'translateY(-30%) scale(.7)' }, { opacity: 1, transform: 'translateY(0) scale(1.06, .94)', offset: 0.65 },
          { transform: 'translateY(-4%) scale(.98, 1.03)', offset: 0.82 }, { opacity: 1, transform: 'none' }
        ], { duration: 900, delay: 500 + i * 260, fill: 'backwards', easing: 'ease-out' });
      });
      raf = requestAnimationFrame(frame);
    }

    return {
      destroy: function () { dead = true; cancelAnimationFrame(raf); rotors.forEach(function (r) { r.a.cancel(); }); },
      // 점검용: 낮밤과 날씨를 고정한다
      set: function (t, id) { fixed = true; time = t; w = WEATHER.filter(function (x) { return x.id === id; })[0]; apply(); },
      speed: function () { return rotors.map(function (r) { return r.v; }); },
      skip: function (sec) { tick(sec); }
    };
  }

  return { mount: mount, caption: caption, PANES: PANES, glintArt: glintArt, WEATHER: WEATHER, current: null };
})();
