// 댐의 방류수와 물보라. 마을 화면과 실험 화면이 함께 쓴다.
window.DAMWATER = (function () {
  var IMG = 'images/app/', SK = 0.45; // SK: 캔버스 해상도 배율

  // 댐, 방류수, 물보라 그림은 크기(1661 x 947)가 같아 그대로 겹친다.
  // 방류수 그림의 물길 세 개: 맨 윗줄 y, 20픽셀마다 [왼쪽, 오른쪽]
  var DAM_W = 1661, DAM_H = 947;
  var CHUTES = [
    { y: 424, e: [[426, 567], [419, 561], [411, 555], [403, 549], [395, 543], [387, 538], [378, 532], [369, 526], [359, 520], [350, 513], [340, 507], [328, 500], [317, 493], [304, 485], [290, 476], [272, 465], [252, 452], [232, 435], [213, 414], [198, 395], [189, 381]] },
    { y: 444, e: [[671, 818], [665, 813], [657, 808], [651, 803], [644, 798], [636, 793], [628, 788], [620, 783], [611, 777], [602, 771], [591, 765], [580, 758], [570, 751], [555, 743], [541, 734], [524, 723], [505, 710], [483, 695], [463, 677], [448, 660], [439, 648]] },
    { y: 464, e: [[921, 1070], [915, 1066], [908, 1062], [902, 1058], [895, 1054], [889, 1050], [882, 1045], [875, 1041], [867, 1036], [858, 1031], [849, 1025], [840, 1019], [829, 1013], [816, 1005], [802, 996], [785, 986], [764, 973], [742, 957], [723, 940], [710, 924], [703, 912]] }
  ];
  var SPLASH = [[160, 685, 285, 202], [435, 712, 275, 192], [703, 738, 275, 182]]; // 물보라 세 개의 자리

  function edge(c, y) {
    var n = Math.max(0, Math.min(c.e.length - 1.001, (y - c.y) / 20)), i = Math.floor(n), f = n - i;
    return [c.e[i][0] + (c.e[i + 1][0] - c.e[i][0]) * f, c.e[i][1] + (c.e[i + 1][1] - c.e[i][1]) * f];
  }

  function create(canvas) {
    var g = canvas.getContext('2d'), water = new Image(), spray = new Image(), at = 0, amount = -1, calls = [];
    canvas.width = DAM_W * SK; canvas.height = DAM_H * SK;
    function loaded() { return water.naturalWidth && spray.naturalWidth; }
    water.onload = spray.onload = function () { if (loaded()) calls.splice(0).forEach(function (f) { f(); }); };
    water.src = IMG + 'hydro_water.png'; spray.src = IMG + 'hydro_spray.png';

    return {
      ready: function (f) { if (loaded()) f(); else calls.push(f); },
      // 그림의 물결을 물길을 따라 아래로 밀어 내리고, 두 장을 번갈아 겹쳐 끊김 없이 흐르게 한다.
      // dt가 0이면 멈춘 모습을 그린다. goal은 물의 양(0~1), rate는 흐르는 빠르기.
      draw: function (dt, goal, rate) {
        if (!loaded()) return;
        amount = amount < 0 ? goal : amount + (goal - amount) * Math.min(1, dt * 0.9);
        at += dt * (0.55 + 0.6 * amount) * (rate || 1);
        var q = water.naturalWidth / DAM_W, STEP = 8, REACH = 190, wide = 0.5 + 0.56 * amount;
        g.setTransform(SK, 0, 0, SK, 0, 0); g.clearRect(0, 0, DAM_W, DAM_H);
        CHUTES.forEach(function (c, n) {
          for (var k = 0; k < 2; k++) {
            var p = (at + k * 0.5 + n * 0.21) % 1;
            g.globalAlpha = k ? 1 - Math.abs(2 * p - 1) : 1;
            for (var y = c.y - 12; y < c.y + 402; y += STEP) {
              var sy = Math.max(c.y - 8, y - p * REACH);
              var a = edge(c, sy), b = edge(c, y), m = (b[0] + b[1]) / 2, half = (b[1] - b[0]) / 2 * wide;
              g.drawImage(water, a[0] * q, sy * q, (a[1] - a[0]) * q, STEP * q, m - half, y, half * 2, STEP + 1.5);
            }
          }
        });
        SPLASH.forEach(function (r, n) {
          var still = at === 0;
          for (var k = 0; k < (still ? 1 : 3); k++) {
            var p = still ? 0.5 : (at * 0.9 + k / 3 + n * 0.17) % 1, s = (0.5 + 0.5 * amount) * (0.75 + 0.35 * p);
            g.globalAlpha = Math.sin(p * Math.PI) * 0.95;
            g.save(); g.translate(r[0] + r[2] / 2, r[1] + r[3]); g.scale(k === 1 ? -s : s, s);
            g.drawImage(spray, r[0] * q, r[1] * q, r[2] * q, r[3] * q, -r[2] / 2, -r[3], r[2], r[3]); g.restore();
          }
        });
        g.globalAlpha = 1;
      }
    };
  }
  return { create: create };
})();