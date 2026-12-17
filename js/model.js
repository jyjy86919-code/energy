// 실험 ②의 모형 규칙. 화면과 분리되어 있어 따로 점검할 수 있다.
// 조건 값은 content.js의 options 순서(0부터)이고, 결과는 전기 칸 0~9이다.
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

  return { MAX: MAX, output: output, changed: changed, fairPair: fairPair, trend: trend };
})();
