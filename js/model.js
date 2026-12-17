// 가상 실험의 모형 규칙. 화면과 분리되어 있어 따로 점검할 수 있다.
// 실험 ②의 조건 값은 content.js의 options 순서(0부터)이고, 결과는 전기 칸 0~9이다.
window.MODEL = (function () {
  var MAX = 9;

  function output(method, c) {
    if (method === 'solar') return c.time === 0 ? 0 : (c.sun + 1) * 3;
    if (method === 'wind') return c.wind * c.wind;
    return (c.amount + 1) * (c.height + 1);
  }

  // 두 조건 묶음에서 값이 다른 조건의 이름
  function changed(a, b) {
    return Object.keys(b).filter(function (k) { return a[k] !== b[k]; });
  }

  // 한 조건(v)만 다르게 한 기록 두 개를 찾는다. 차이가 가장 큰 짝을 고른다.
  function fairPair(records, method, v) {
    var best = null;
    var list = records.filter(function (r) {
      return r.m === method && !(method === 'solar' && v === 'sun' && r.c.time === 0);
    });
    list.forEach(function (a) {
      list.forEach(function (b) {
        var d = changed(a.c, b.c);
        if (d.length !== 1 || d[0] !== v || a.c[v] >= b.c[v]) return;
        if (!best || b.c[v] - a.c[v] > best.high.c[v] - best.low.c[v]) best = { low: a, high: b };
      });
    });
    return best;
  }

  function trend(pair) {
    if (pair.high.out > pair.low.out) return 'more';
    return pair.high.out < pair.low.out ? 'less' : 'same';
  }

  // ---------- 실험 ① 자원 사용 ----------
  // 10칸에서 시작해 5번 쓴다. kind: finite(다시 채워지지 않음), grow(한 번에 2칸씩 다시 자람), flow(써도 줄지 않음)
  var FULL = 10, USE = [1, 2, 4], GROW = 2;
  function useUp(kind, use) {
    var left = [FULL], now = FULL;
    for (var i = 0; i < 5; i++) {
      if (kind !== 'flow') now = Math.max(0, now - USE[use]);
      if (kind === 'grow' && now > 0) now = Math.min(FULL, now + GROW);
      left.push(now);
    }
    return left;
  }
  // 몇 번째에 바닥났는지. 바닥나지 않았으면 0
  function emptyAt(left) { return Math.max(0, left.indexOf(0)); }

  // ---------- 실험 ③ 에너지 효율 ----------
  // 밝기와 시간이 같을 때 쓴 전기(빛 + 열). 0: 백열전구, 1: LED 전구
  var BULB = [{ light: 1, heat: 8 }, { light: 1, heat: 1 }];
  // 바깥이 추울 때 시간마다 집 안의 온도. 0: 단열 안 함, 1: 단열함
  var WARM = [[9, 6, 4, 3, 2], [9, 8, 7, 6, 5]];

  // ---------- 실험 ④ 마을 자원 관리 ----------
  // 날씨의 순서는 시도할 때마다 같다. make: 재생에너지로 만들 수 있는 양
  var DAYS = [{ id: 'clear', make: 4 }, { id: 'rain', make: 2 }, { id: 'windy', make: 5 }, { id: 'cloudy', make: 1 }, { id: 'clear', make: 4 }];
  var NEED = [3, 4, 6], MAXFIX = 2;
  function need(use, fix) { return Math.max(1, NEED[use] - fix); }
  // s: { turn, stock, fix }, c: { power: 'fossil'|'renew'|'mix', use: 0~2, build: 0|1 }
  // 시설을 개선하면 재료로 자원 1칸을 쓰고, 다음 차례부터 필요한 에너지가 1칸 준다.
  function townTurn(s, c) {
    var day = DAYS[s.turn], want = need(c.use, s.fix), build = c.build && s.stock > 0 && s.fix < MAXFIX ? 1 : 0;
    var made = c.power === 'fossil' ? 0 : Math.min(want, day.make);
    var burn = c.power === 'renew' ? 0 : Math.min(s.stock - build, want - made);
    var lack = want - made - burn;
    return {
      turn: s.turn, day: day.id, can: day.make, power: c.power, use: c.use, build: build, fix: s.fix, need: want, made: made, burn: burn, lack: lack,
      before: s.stock, stock: s.stock - build - burn, life: Math.max(0, [2, 3, 3][c.use] - lack)
    };
  }

  return {
    MAX: MAX, output: output, changed: changed, fairPair: fairPair, trend: trend,
    FULL: FULL, useUp: useUp, emptyAt: emptyAt, BULB: BULB, WARM: WARM, DAYS: DAYS, MAXFIX: MAXFIX, need: need, townTurn: townTurn
  };
})();
