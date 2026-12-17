// 결과 카드를 이미지(PNG)로 그린다.
window.CARD = (function () {
  var W = 1600, H = 1130, FONT = '"Pretendard","Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

  function condText(r) {
    var C = window.CONTENT.methods[r.m];
    return C.conds.filter(function (d) { return !(r.m === 'solar' && d.id === 'sun' && r.c.time === 0); })
      .map(function (d) { return d.name + ' ' + d.options[r.c[d.id]]; }).join(', ');
  }

  function wrap(g, text, width, maxLines) {
    var lines = [], line = '';
    Array.from(text.replace(/\s+/g, ' ').trim()).forEach(function (ch) {
      if (g.measureText(line + ch).width > width) {
        var cut = line.lastIndexOf(' ');
        if (cut > line.length * 0.6 && ch !== ' ') { lines.push(line.slice(0, cut)); line = line.slice(cut + 1) + ch; }
        else { lines.push(line); line = ch.trim(); }
      } else line += ch;
    });
    if (line) lines.push(line);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'; }
    return lines;
  }

  // 같은 조건의 기록은 한 번만 남기고, 발전 방식별로 묶어 조건이 커지는 순서로 놓는다.
  // 칸이 모자라면 예상을 확인한 기록을 먼저 남기고, 나머지는 최근 기록으로 채운다.
  function rows(records, max) {
    var C = window.CONTENT, order = Object.keys(C.methods), seen = {};
    var all = records.filter(function (r) {
      var k = r.m + condText(r);
      return seen[k] ? false : (seen[k] = true);
    });
    var keep = [];
    C.predictions.forEach(function (p) {
      var pair = window.MODEL.fairPair(all, p.method, p.id);
      if (pair) [pair.low, pair.high].forEach(function (r) { if (keep.indexOf(r) < 0) keep.push(r); });
    });
    all.slice().reverse().forEach(function (r) { if (keep.length < max && keep.indexOf(r) < 0) keep.push(r); });
    keep.sort(function (a, b) {
      if (a.m !== b.m) return order.indexOf(a.m) - order.indexOf(b.m);
      return C.methods[a.m].conds.reduce(function (d, c) { return d || a.c[c.id] - b.c[c.id]; }, 0);
    });
    return { list: keep, total: all.length };
  }

  function draw(data) {
    var C = window.CONTENT, cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = W; cv.height = H;
    function text(s, x, y, size, color, weight) {
      g.font = (weight || 500) + ' ' + size + 'px ' + FONT; g.fillStyle = color || '#1d3040'; g.fillText(s, x, y);
    }
    g.fillStyle = '#f5f9f8'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1d3557'; g.fillRect(0, 0, W, 170);
    text('발전 방식 비교', 70, 108, 58, '#ffffff', 800);
    g.textAlign = 'right';
    text(data.nick, W - 70, 82, 38, '#ffd45c', 700);
    text(data.date, W - 70, 130, 28, '#dbe6ee');
    g.textAlign = 'left';

    text('나의 예상: 전기의 양은', 70, 245, 34, '#0f6b63', 800);
    text('나의 판단', 500, 243, 24, '#465a67', 700);
    C.predictions.forEach(function (p, i) {
      var o = C.predictionOptions.filter(function (x) { return x.id === data.pred[p.id]; })[0];
      text(p.text, 70, 305 + i * 52, 28);
      text(o ? o.text : '', 375, 305 + i * 52, 28, '#1d3040', 800);
      var j = window.MODEL.fairPair(data.records, p.method, p.id) && data.judge[p.id];
      text(j === 'same' ? '예상과 같음' : j === 'diff' ? '예상과 다름' : '아직 확인 안 함', 500, 304 + i * 52, 25, j === 'same' ? '#0f6b63' : j === 'diff' ? '#b23a1e' : '#465a67', j ? 800 : 500);
    });
    if (data.reason) {
      g.font = '500 25px ' + FONT;
      wrap(g, '까닭: ' + data.reason, 590, 6).forEach(function (l, i) { text(l, 70, 530 + i * 35, 25, '#465a67'); });
    }

    var recs = rows(data.records, 10), gap = Math.min(52, 410 / Math.max(recs.list.length - 1, 1));
    text('실험 결과', 720, 245, 34, '#0f6b63', 800);
    text('칸 수는 같은 발전 방식 안에서만 비교해요.', 880, 243, 24, '#465a67');
    recs.list.forEach(function (r, i) {
      var y = 305 + i * gap, first = !i || recs.list[i - 1].m !== r.m;
      if (first && i) { g.fillStyle = '#b9c9cc'; g.fillRect(720, Math.round(y - 9 - gap / 2), W - 790, 2); }
      if (first) text(C.methods[r.m].name, 720, y, 28, '#1d3040', 800);
      text(condText(r), 830, y, 25);
      for (var k = 0; k < window.MODEL.MAX; k++) { g.fillStyle = k < r.out ? '#f2a71b' : '#d5e0e2'; g.fillRect(1215 + k * 27, y - 23, 22, 28); }
      text(r.out + '칸', 1474, y, 26, '#1d3040', 700);
    });

    g.fillStyle = '#ffffff'; g.fillRect(70, 735, W - 140, 300);
    var ch = C.choices.filter(function (x) { return x.id === data.choice; })[0];
    text('나의 설명', 105, 795, 34, '#0f6b63', 800);
    text('우리 마을에 알맞은 방식: ' + (ch ? ch.text : ''), 290, 794, 30, '#1d3040', 800);
    g.font = '500 34px ' + FONT;
    wrap(g, data.explain, W - 215, 5).forEach(function (l, i) { text(l, 105, 850 + i * 43, 34); });
    text(C.title + ' · ' + C.modelNote, 70, 1088, 23, '#465a67');
    if (recs.total > recs.list.length) {
      g.textAlign = 'right';
      text('실험한 조건 ' + recs.total + '가지 중 ' + recs.list.length + '가지를 실었어요.', W - 70, 1088, 23, '#465a67');
      g.textAlign = 'left';
    }
    return cv;
  }

  return { draw: draw, condText: condText };
})();
