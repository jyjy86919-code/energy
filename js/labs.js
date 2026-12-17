// 실험 ①, ③, ④의 실험하기 화면. 문구는 content.js, 계산은 model.js에 있다.
// 장면의 위치는 720 x 380 기준 좌표이다.
window.LABS = (function () {
  var C = window.CONTENT, M = window.MODEL, IMG = 'images/app/';
  var anim = null; // 진행 중인 실험의 차례. 화면을 떠나면 사라진다.

  function rep(n, fn) { var s = ''; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function text(x, y, size, s, color, anchor, weight) {
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" font-weight="' + (weight || 800) + '" fill="' + (color || '#1d3557') + '" text-anchor="' + (anchor || 'middle') + '">' + s + '</text>';
  }
  function scene(label, body) { return '<div class="s-scene" role="img" aria-label="' + label + '">' + body + '</div>'; }
  function art(body) { return '<svg class="s-art" viewBox="0 0 720 380">' + body + '</svg>'; }
  function pic(name, x, y, w, h, cls) {
    return '<div class="s-item ' + (cls || '') + '" style="left:' + x / 7.2 + '%;top:' + y / 3.8 + '%;width:' + w / 7.2 + '%;height:' + h / 3.8 + '%"><img src="' + IMG + name + '" alt="" decoding="sync" draggable="false"></div>';
  }
  var MEADOW = '<img class="s-bg" src="' + IMG + 'lab_meadow.jpg" alt="" decoding="sync">';

  // 시간에 따라 남은 양을 막대로 보여 준다. 아직 지나지 않은 차례는 비워 둔다.
  function chart(title, vals, upto, max, color, unit) {
    var x = 424, y = 44, w = 276, h = 292, base = y + h - 44, top = y + 66, step = (w - 30) / vals.length;
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="16" fill="#fff" fill-opacity=".94"/>' + text(x + w / 2, y + 32, 19, title) +
      vals.map(function (v, i) {
        var cx = x + 15 + step * (i + 0.5), bh = (base - top) * v / max, on = i <= upto;
        return '<rect x="' + (cx - 15) + '" y="' + top + '" width="30" height="' + (base - top) + '" rx="5" fill="#e3ebec"/>' +
          (on ? '<rect x="' + (cx - 15) + '" y="' + (base - bh) + '" width="30" height="' + bh + '" rx="5" fill="' + color + '"/>' + text(cx, v ? base - bh - 5 : base - 6, 17, v) : '') +
          text(cx, base + 24, 16, i ? i + unit : '처음', '#465a67', 'middle', 600);
      }).join('');
  }

  // 실험을 시작한다. 결과는 바로 저장하고, 화면에는 한 차례씩 보여 준다.
  function play(api, steps, ms) {
    if (!api.motion()) { api.refresh(); return; }
    anim = { step: 0 };
    (function next() {
      api.refresh();
      api.after(ms, function () {
        if (!anim) return;
        anim.step++;
        if (anim.step >= steps) { anim = null; api.refresh(); } else next();
      });
    })();
  }
  function same(list, test) { var r = list.filter(test); return r[r.length - 1] || null; }
  function meter(inner, msg) { return '<div class="meter"><span class="meter-q">' + inner + '</span><p role="status">' + msg + '</p></div>'; }
  var ASK = '<b class="unknown">?</b>';
  function cond(name, id, options, value, off) {
    var U = window.UI;
    return '<div class="cond" role="group" aria-label="' + name + '"><span>' + name + '</span><div class="opts">' +
      options.map(function (o) { return U.choice('lab', o[0], o[1], o[0] === value, 'data-id="' + id + '"' + (off ? ' disabled' : '')); }).join('') + '</div></div>';
  }
  function list(names) { return names.map(function (n, i) { return [String(i), n]; }); }
  function tabs(items, now) {
    return '<div class="opts tabs">' + items.map(function (t) { return window.UI.choice('lab', t[0], t[1], t[0] === now, 'data-id="tab"' + (anim ? ' disabled' : '')); }).join('') + '</div>';
  }
  function layout(sceneHtml, meterHtml, note, panel) {
    return '<div class="lab"><section class="stage"><div class="scene">' + sceneHtml + '</div>' + meterHtml + '<p class="note">' + C.modelNote + ' ' + note + '</p></section><section class="panel">' + panel + '</section></div>';
  }
  function log(head, rows) {
    if (!rows.length) return '<p class="note">아직 기록이 없어요.</p>';
    return '<div class="log"><table><thead><tr>' + head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td>' + r.join('</td><td>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }

  // ---------- 그림 조각 (64 x 64) ----------
  var ICON = {
    oil: '<rect x="14" y="10" width="36" height="46" rx="5" fill="#34495e"/><path d="M14 24h36M14 42h36" stroke="#5f7a92" stroke-width="3"/><ellipse cx="32" cy="11" rx="18" ry="5" fill="#5f7a92"/><path d="M32 25c5 7 7 9 7 13a7 7 0 0 1-14 0c0-4 2-6 7-13Z" fill="#ffb52e"/>',
    coal: '<path d="M8 50l6-18 13-5 9 8 5-13 12 4 5 14-4 13Z" fill="#2b2f36"/><path d="M14 32l13-5 4 12-13 5ZM41 22l12 4-3 10-13-1Z" fill="#59616c"/><path d="M8 50l10-6 13-5 9 6 14 8Z" fill="#191c21"/>',
    gas: '<path d="M32 5c3 12 18 18 18 35a18 18 0 0 1-36 0c0-9 5-13 8-20 3 3 4 6 4 9 5-6 7-14 6-24Z" fill="#2f8fe0"/><path d="M32 30c2 7 9 9 9 17a9 9 0 0 1-18 0c0-6 6-9 9-17Z" fill="#bfe6ff"/>',
    iron: '<path d="M7 48l7-24 16-11 18 6 9 20-6 14H15Z" fill="#8a6a57"/><path d="M14 24l16-11 4 14-13 8Z" fill="#b08e78"/><path d="M34 27l14-8 9 20-14 3Z" fill="#6e5141"/><path d="M20 42l7-3 4 6-8 3ZM40 47l7-3 2 5-7 2ZM27 22l5-2 2 5-5 2Z" fill="#e8edf0"/>',
    wood: '<rect x="18" y="20" width="42" height="26" rx="4" fill="#96602f"/><path d="M28 27h28M30 38h24" stroke="#774720" stroke-width="3" stroke-linecap="round"/><ellipse cx="18" cy="33" rx="12" ry="13" fill="#e9bd80"/><ellipse cx="18" cy="33" rx="7" ry="8" fill="none" stroke="#b9803f" stroke-width="2.5"/><circle cx="18" cy="33" r="2.5" fill="#b9803f"/>',
    sun: rep(8, function (i) { return '<path transform="rotate(' + i * 45 + ' 32 32)" d="M32 11V4" stroke="#f59f1c" stroke-width="5" stroke-linecap="round"/>'; }) + '<circle cx="32" cy="32" r="16" fill="#ffc93a"/><circle cx="27" cy="26" r="6" fill="#ffe894"/>',
    wind: '<path d="M6 24h32q9 0 9-8t-8-7q-6 0-6 6M6 36h44q9 0 9 8t-8 8q-7 0-7-6M6 48h22" fill="none" stroke="#4aa5bd" stroke-width="6" stroke-linecap="round"/>',
    water: '<path d="M32 5c11 16 18 24 18 35a18 18 0 0 1-36 0C14 29 21 21 32 5Z" fill="#38a9dd"/><path d="M22 40a10 10 0 0 0 9 11" fill="none" stroke="#d6f2ff" stroke-width="4" stroke-linecap="round"/>',
    car: '<path d="M4 42c0-8 4-11 11-12l7-11q2-4 7-4h12q5 0 8 4l7 11q6 1 6 8v7H4Z" fill="#e1523a"/><path d="M21 29l5-8q1-2 4-2h4v10ZM38 19h4q3 0 4 2l5 8H38Z" fill="#cfeef7"/><circle cx="18" cy="46" r="8" fill="#26323d"/><circle cx="47" cy="46" r="8" fill="#26323d"/><circle cx="18" cy="46" r="3.5" fill="#dfe6ea"/><circle cx="47" cy="46" r="3.5" fill="#dfe6ea"/><path d="M57 36h5" stroke="#ffe070" stroke-width="4"/>',
    stove: '<rect x="6" y="34" width="52" height="22" rx="4" fill="#c3ced5"/><rect x="6" y="34" width="52" height="6" fill="#8f9fa9"/><circle cx="20" cy="49" r="4" fill="#34495e"/><circle cx="44" cy="49" r="4" fill="#34495e"/><path d="M16 33h32" stroke="#34495e" stroke-width="4"/><path d="M20 30q-4-6 2-13 1 5 4 6 0-8 6-14 6 6 6 14 3-1 4-6 6 7 2 13Z" fill="#2f8fe0"/><path d="M27 30q-1-5 5-10 6 5 5 10Z" fill="#bfe6ff"/>',
    pot: '<path d="M10 28h44v18q0 10-10 10H20q-10 0-10-10Z" fill="#56636d"/><path d="M15 34v12q0 5 5 6" fill="none" stroke="#95a4ae" stroke-width="4" stroke-linecap="round"/><path d="M3 34h8M53 34h8" stroke="#2f3a42" stroke-width="6" stroke-linecap="round"/><path d="M8 27q2-11 24-11t24 11Z" fill="#79888f"/><circle cx="32" cy="13" r="4.5" fill="#2f3a42"/>',
    note: '<rect x="13" y="7" width="40" height="50" rx="4" fill="#2f9e8f"/><rect x="18" y="7" width="35" height="50" rx="3" fill="#fffdf4"/><path d="M25 20h21M25 29h21M25 38h21M25 47h13" stroke="#9db3bd" stroke-width="3"/><path d="M10 15h8M10 25h8M10 35h8M10 45h8" stroke="#5d6e78" stroke-width="3" stroke-linecap="round"/>',
    tap: '<path d="M8 22h26q16 0 16 16v4H38v-3q0-5-5-5H8Z" fill="#aebcc5"/><path d="M8 22h26q8 0 12 5H8Z" fill="#dfe7eb"/><path d="M24 22v-8M14 12h20" stroke="#6f818c" stroke-width="6" stroke-linecap="round"/><rect x="4" y="18" width="7" height="20" rx="2" fill="#6f818c"/><path d="M44 46c4 6 5 8 5 10a5 5 0 0 1-10 0c0-2 1-4 5-10Z" fill="#38a9dd"/>',
    panel: '<path d="M14 12h42L48 44H4Z" fill="#24508f" stroke="#dfe7eb" stroke-width="3" stroke-linejoin="round"/><path d="M28 12l-9 32M42 12l-9 32M11 23h42M8 34h42" stroke="#a9c4e8" stroke-width="2"/><path d="M28 45v10M18 56h20" stroke="#6f818c" stroke-width="5" stroke-linecap="round"/>'
  };
  function icon(id) { return '<svg viewBox="0 0 64 64" aria-hidden="true">' + ICON[id] + '</svg>'; }
  function put(id, x, y, size, op) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + size / 64 + ')" opacity="' + (op || 1) + '">' + ICON[id] + '</g>'; }

  // ---------- 실험 ① ----------
  var one = {
    fresh: function () { return { tab: 'find', item: '', wrong: '', found: [], m: 'oil', use: 0 }; },
    kind: function (m) { return C.labs[1].resources.filter(function (r) { return r.id === m; })[0].kind; },

    view: function (e) {
      var L = C.labs[1], s = e.lab;
      return tabs([['find', '자원 찾기 ' + s.found.length + '/' + L.items.length], ['use', '자원 사용 실험']], s.tab) + (s.tab === 'find' ? one.find(e) : one.use(e));
    },
    find: function (e) {
      var U = window.UI, L = C.labs[1], s = e.lab, all = s.found.length === L.items.length;
      var it = L.items.filter(function (x) { return x.id === s.item; })[0], ok = it && s.found.indexOf(it.id) >= 0;
      var picks = L.items.map(function (x, i) {
        var got = s.found.indexOf(x.id) >= 0;
        return '<button type="button" class="pick' + (got ? ' got' : '') + '" data-act="lab" data-id="item" data-val="' + x.id + '" aria-pressed="' + (s.item === x.id) + '" style="left:' + [4, 36, 68][i % 3] + '%;top:' + (i < 3 ? 4 : 52) + '%">' + icon(x.id) +
          '<span>' + x.name + (got ? '<b>' + L.names[x.use] + '</b>' : '') + '</span></button>';
      }).join('');
      var panel = !it ? '<h2>어떤 자원을 쓸까요?</h2><p>' + (all ? '모두 찾았어요.' : '그림에서 물건을 하나 눌러 보세요.') + '</p>'
        : '<h2>' + it.ask + '</h2>' + (ok
          ? '<p class="good" role="status"><b>' + L.names[it.use] + '</b> ' + it.fact + '</p>'
          : '<div class="opts three">' + L.choicesOf.map(function (r) { return U.choice('lab', r, icon(r) + L.names[r], false, 'data-id="answer"'); }).join('') + '</div>' +
            (s.wrong ? '<p class="hint" role="status">' + L.names[s.wrong] + one.josa(L.names[s.wrong]) + ' 아니에요. ' + it.hint + '</p>' : ''));
      if (all) panel += U.btn('lab', '자원 사용 실험하러 가기', 'main wide', 'data-id="tab" data-val="use"');
      return '<div class="lab"><section class="stage"><div class="scene"><div class="s-scene">' + MEADOW + pic('school.png', 250, 96, 240, 102) + picks + '</div></div>' +
        '<p class="note">우리가 쓰는 물건에는 여러 가지 자원이 쓰여요. 여기에서는 물건마다 대표 자원을 하나씩 찾아요.</p></section><section class="panel">' + panel + '</section></div>';
    },
    // 받침에 따라 '은'과 '는'을 고른다.
    josa: function (w) { return (w.charCodeAt(w.length - 1) - 0xac00) % 28 ? '은' : '는'; },

    use: function (e) {
      var L = C.labs[1], s = e.lab, kind = one.kind(s.m), name = L.names[s.m], busy = !!anim;
      var r = same(e.records, function (x) { return x.m === s.m && x.use === s.use; });
      var upto = !r ? 0 : busy ? anim.step : 5, now = r ? r.left[upto] : M.FULL, empty = r ? M.emptyAt(r.left) : 0;
      var b = MEADOW + art('<rect x="20" y="44" width="384" height="292" rx="16" fill="#fff" fill-opacity=".82"/>' + text(212, 76, 19, '남아 있는 ' + name + ' ' + now + '칸') +
        rep(10, function (i) { return put(s.m, 34 + (i % 5) * 73, 100 + Math.floor(i / 5) * 112, 64, i < now ? 1 : 0.13); }) +
        chart('차례마다 남은 양', r ? r.left : [10, 0, 0, 0, 0, 0], upto, M.FULL, '#f2a71b', '번'));
      var msg = busy ? anim.step + '번째까지 썼어요…' : !r ? '쓰는 양을 정하고 실험해 보세요.' : empty ? empty + '번째에 바닥났어요.' : '5번 쓴 뒤 ' + r.left[5] + '칸이 남았어요.';
      var shown = busy ? e.records.slice(0, -1) : e.records;
      return layout(scene(name + ' 10칸 중 ' + now + '칸이 남아 있어요', b), meter(r && !busy ? window.UI.bars(r.left[5], 10) : ASK, msg), L.kindNote[kind],
        '<h2>바꿀 조건</h2>' + cond('자원', 'm', L.resources.map(function (x) { return [x.id, L.names[x.id]]; }), s.m, busy) + cond('한 번에 쓰는 양', 'use', list(L.uses), String(s.use), busy) +
        window.UI.btn('lab', '5번 써 보기', 'main wide', 'data-id="run"' + (busy || r ? ' disabled' : '')) + '<h2>실험 기록</h2>' +
        log(['자원과 쓴 양', '남은 양'], shown.slice().reverse().map(function (x) { return [L.names[x.m] + ', ' + L.uses[x.use], window.UI.bars(x.left[5], 10) + '<span>' + x.left[5] + '칸</span>']; })));
    },
    act: function (e, id, val, api) {
      var L = C.labs[1], s = e.lab;
      if (id === 'tab') s.tab = val;
      if (id === 'item') { s.item = val; s.wrong = ''; }
      if (id === 'answer') {
        var it = L.items.filter(function (x) { return x.id === s.item; })[0];
        if (val === it.use) { s.found.push(it.id); s.wrong = ''; } else s.wrong = val;
      }
      if (id === 'm') s.m = val;
      if (id === 'use') s.use = Number(val);
      if (id === 'run') {
        e.records.push({ m: s.m, use: s.use, left: M.useUp(one.kind(s.m), s.use) });
        api.save(); play(api, 6, 650); return;
      }
      api.save(); api.refresh();
    },
    ready: function (e) {
      if (e.lab.found.length < C.labs[1].items.length) return '자원 찾기를 모두 마쳐 주세요.';
      if (e.records.length < 2) return '자원 사용 실험을 두 번 이상 해 주세요.';
      return C.labs[1].predictions.some(function (p) { return one.evidence(e, p.id); }) ? '' : '석유, 나무, 햇빛 중 하나를 실험해 주세요.';
    },
    evidence: function (e, id) {
      function ends(r, hint) {
        var n = r.left[5];
        return { truth: n < 10 ? 'less' : 'same', rows: [['처음', 10, 10, '10칸'], ['나중', n, 10, n + '칸']], hint: hint };
      }
      function of(m) { return e.records.filter(function (r) { return r.m === m; }).sort(function (a, b) { return b.use - a.use; }); }
      var oil = of('oil'), L = C.labs[1];
      if (id === 'oil') return oil.length ? ends(oil[0], '처음과 나중의 칸 수를 비교해 보세요.') : null;
      if (id === 'sun') return of('sun').length ? ends(of('sun')[0], '햇빛을 쓴 뒤에 칸 수가 달라졌나요?') : null;
      if (id === 'wood') { var w = of('wood').filter(function (r) { return r.use === 2; }); return w.length ? ends(w[0], '많이 벤 나무의 처음과 나중 칸 수를 비교해 보세요.') : null; }
      var few = oil[oil.length - 1], many = oil[0];
      if (!oil.length || few.use === many.use) return null;
      return {
        truth: 'fast', hint: '쓴 양이 늘어날 때 바닥나는 때가 어떻게 달라졌나요?',
        rows: [few, many].map(function (r) { var n = M.emptyAt(r.left); return [L.uses[r.use], null, 0, n ? n + '번째에 바닥남' : '아직 ' + r.left[5] + '칸 남음']; })
      };
    },
    missing: { oil: '석유를 실험한 기록이 아직 없어요.', fast: '석유를 쓰는 양을 바꾼 기록이 두 개 있어야 해요.', wood: '나무를 ‘많이’ 쓴 기록이 아직 없어요.', sun: '햇빛을 실험한 기록이 아직 없어요.' },
    back: function (e, id) { e.lab.tab = 'use'; e.lab.m = { oil: 'oil', fast: 'oil', wood: 'wood', sun: 'sun' }[id]; if (id === 'wood') e.lab.use = 2; },
    cardRows: function (e) {
      var L = C.labs[1], order = L.resources.map(function (r) { return r.id; }), first = { oil: 0, wood: 1, sun: 2 };
      var all = e.records.slice(), keep = all.slice().sort(function (a, b) { return (a.m in first ? first[a.m] : 9) - (b.m in first ? first[b.m] : 9); }).slice(0, 10);
      keep.sort(function (a, b) { return order.indexOf(a.m) - order.indexOf(b.m) || a.use - b.use; });
      return { max: 10, total: all.length, list: keep.map(function (r) { var n = M.emptyAt(r.left); return { group: L.names[r.m], text: L.uses[r.use] + ' 쓰기' + (n ? ', ' + n + '번째에 바닥남' : ''), out: r.left[5] }; }) };
    }
  };

  // ---------- 실험 ③ ----------
  function bulbScene(v, r, busy) {
    var on = !!r, b = M.BULB[v], cells = on ? (busy ? Math.min(b.light + b.heat, anim.step * 3) : b.light + b.heat) : 0;
    var s = '<defs><linearGradient id="l-wall" x2="0" y2="1"><stop offset="0" stop-color="' + (on ? '#fff3cf' : '#aebbc9') + '"/><stop offset="1" stop-color="' + (on ? '#f6d998' : '#8596a8') + '"/></linearGradient><radialGradient id="l-halo"><stop offset=".15" stop-color="#fffbe0"/><stop offset=".5" stop-color="#ffec9a" stop-opacity=".7"/><stop offset="1" stop-color="#ffec9a" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="l-cap" x2="1"><stop offset="0" stop-color="#8998a3"/><stop offset=".4" stop-color="#eef3f5"/><stop offset="1" stop-color="#7c8b96"/></linearGradient><radialGradient id="l-glass" cx=".36" cy=".34" r=".75"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + (on ? '#ffe27a' : '#cdd8df') + '"/></radialGradient></defs>' +
      '<rect width="720" height="380" fill="url(#l-wall)"/><rect y="318" width="720" height="62" fill="#a8713f"/><rect y="318" width="720" height="9" fill="#c98f58"/>' +
      (on ? '<circle cx="210" cy="190" r="178" fill="url(#l-halo)"/>' : '') + '<path d="M210 0V74" stroke="#2e3d4a" stroke-width="7"/><path d="M188 70h44v42h-44Z" fill="url(#l-cap)"/><path d="M188 82h44M188 94h44" stroke="#6d7c87" stroke-width="3"/>';
    if (v) s += '<path d="M180 112h60l10 58h-80Z" fill="#eef2f4"/><path d="M188 120l-6 44M204 120l-2 44M220 120l2 44M234 120l6 44" stroke="#b6c2c9" stroke-width="4"/><path d="M170 170h80a46 46 0 0 1-80 0Z" fill="url(#l-glass)" stroke="#d9c98c" stroke-width="2"/><path d="M167 170q0 62 43 62t43-62Z" fill="url(#l-glass)" stroke="#d9c98c" stroke-width="2"/>';
    else s += '<path d="M190 112q-2 20-18 34a56 56 0 1 0 76 0q-16-14-18-34Z" fill="url(#l-glass)" stroke="#d9c98c" stroke-width="2.5"/><path d="M200 114v52M220 114v52M200 166l5-9 5 9 5-9 5 9" fill="none" stroke="' + (on ? '#e8590c' : '#5d6b76') + '" stroke-width="4" stroke-linejoin="round"/>';
    if (on) s += [[88, 150], [64, 205], [96, 262], [332, 150], [356, 205], [324, 262], [160, 276], [260, 276]].slice(v ? 7 : 0).map(function (p) {
      return '<path class="gust" d="M' + p[0] + ' ' + (p[1] + 24) + 'q-10-12 0-24t0-24" fill="none" stroke="#e2492b" stroke-width="6" stroke-linecap="round"/>';
    }).join('');
    s += text(210, 358, 20, C.labs[3].tests.bulb.options[v], '#fff');
    s += '<rect x="440" y="30" width="250" height="274" rx="16" fill="#fff" fill-opacity=".95"/>' + text(565, 62, 20, '쓴 전기') +
      rep(9, function (i) { return '<rect x="478" y="' + (270 - i * 23) + '" width="82" height="19" rx="4" fill="' + (i >= cells ? '#e3ebec' : i < b.light ? '#ffc93a' : '#e2603f') + '"/>'; }) +
      (on && !busy ? text(578, 286, 18, '빛 ' + b.light + '칸', '#7a5600', 'start') + text(578, Math.min(258, 282 - b.heat * 11.5), 18, '열 ' + b.heat + '칸', '#a8321f', 'start') : '');
    return scene(C.labs[3].tests.bulb.options[v] + (on ? '가 켜져 있어요' : '가 꺼져 있어요'), art(s));
  }
  function houseScene(v, r, busy) {
    var vals = M.WARM[v], upto = !r ? 0 : busy ? anim.step : 4, n = r ? (v ? 1 : 4) : 0;
    var s = '<defs><clipPath id="l-in"><circle cx="78" cy="80" r="56"/></clipPath></defs>' +
      rep(46, function (i) { return '<circle cx="' + (i * 97) % 720 + '" cy="' + (i * 61) % 380 + '" r="' + (2 + i % 3) + '" fill="#fff" opacity=".85"/>'; }) +
      rep(n, function (i) { return '<g transform="translate(' + [346, 332, 112, 100][i] + ' ' + [214, 274, 226, 282][i] + ')' + (i > 1 ? ' scale(-1 1)' : '') + '"><path class="gust" d="M0 0q10-9 20 0t20 0m-9-8l10 8-10 8" fill="none" stroke="#e2492b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>'; }) +
      // 벽 속의 모습
      '<circle cx="78" cy="80" r="62" fill="#fff"/><g clip-path="url(#l-in)"><rect x="20" y="20" width="120" height="120" fill="#f3e3c4"/><rect x="20" y="20" width="' + (v ? 38 : 58) + '" height="120" fill="#c8694a"/>' +
      rep(6, function (i) { return '<path d="M20 ' + (36 + i * 18) + 'H' + (v ? 58 : 78) + '" stroke="#eec3ae" stroke-width="3"/>'; }) +
      (v ? '<rect x="58" y="20" width="42" height="120" fill="#ffd45c"/>' + rep(7, function (i) { return '<path d="M60 ' + (30 + i * 17) + 'q10-9 19 0t19 0" fill="none" stroke="#e9a51d" stroke-width="4"/>'; }) : '') + '</g>' +
      '<rect x="22" y="126" width="112" height="28" rx="8" fill="#1d3557"/>' + text(78, 146, 17, v ? '단열재 있음' : '단열재 없음', '#fff') +
      chart('집 안의 따뜻한 정도', vals, upto, 9, '#e2603f', '시간');
    return scene(C.labs[3].tests.house.options[v] + '. 집 안의 따뜻한 정도 ' + vals[upto] + '칸', MEADOW + '<div class="s-cold"></div>' + pic('house_basic.png', 132, 172, 200, 166, 's-house') + art(s));
  }
  var three = {
    fresh: function () { return { tab: 'bulb', bulb: 0, house: 0 }; },
    view: function (e) {
      var L = C.labs[3], s = e.lab, k = s.tab, T = L.tests[k], v = s[k], busy = !!anim;
      var r = same(e.records, function (x) { return x.k === k && x.v === v; }), b = M.BULB[v], w = M.WARM[v];
      var msg = busy ? (k === 'bulb' ? '전구를 켜 두는 중이에요…' : '시간이 지나고 있어요…') : !r ? '조건을 정하고 실험해 보세요.'
        : k === 'bulb' ? '전기 ' + (b.light + b.heat) + '칸을 썼어요. 빛으로 ' + b.light + '칸, 열로 ' + b.heat + '칸이 나왔어요.' : '따뜻한 정도가 ' + w[0] + '칸에서 ' + w[4] + '칸이 되었어요.';
      var shown = busy ? e.records.slice(0, -1) : e.records;
      return tabs([['bulb', '전구 비교'], ['house', '단열 비교']], k) +
        layout(k === 'bulb' ? bulbScene(v, r, busy) : houseScene(v, r, busy), meter(r && !busy ? window.UI.bars(k === 'bulb' ? b.light + b.heat : w[4], 9) : ASK, msg), T.note,
          '<h2>바꿀 조건</h2>' + cond(T.cond, 'v', list(T.options), String(v), busy) + '<p class="same"><b>같게 한 조건</b> ' + T.same + '</p>' +
          window.UI.btn('lab', k === 'bulb' ? '전구 켜기' : '시간 보내기', 'main wide', 'data-id="run"' + (busy || r ? ' disabled' : '')) + '<h2>실험 기록</h2>' +
          log(['조건', k === 'bulb' ? '쓴 전기' : '남은 따뜻함'], shown.filter(function (x) { return x.k === k; }).reverse().map(function (x) { return [T.options[x.v], window.UI.bars(x.out, 9) + '<span>' + x.out + '칸</span>']; })));
    },
    act: function (e, id, val, api) {
      var s = e.lab;
      if (id === 'tab') s.tab = val;
      if (id === 'v') s[s.tab] = Number(val);
      if (id === 'run') {
        var v = s[s.tab], b = M.BULB[v];
        e.records.push({ k: s.tab, v: v, out: s.tab === 'bulb' ? b.light + b.heat : M.WARM[v][4] });
        api.save(); play(api, s.tab === 'bulb' ? 4 : 5, s.tab === 'bulb' ? 350 : 700); return;
      }
      api.save(); api.refresh();
    },
    pair: function (e, k) { return [0, 1].every(function (v) { return e.records.some(function (r) { return r.k === k && r.v === v; }); }); },
    ready: function (e) { return three.pair(e, 'bulb') || three.pair(e, 'house') ? '' : '전구나 단열 중 하나에서 두 조건을 모두 실험해 주세요.'; },
    evidence: function (e, id) {
      if (!three.pair(e, id === 'house' ? 'house' : 'bulb')) return null;
      var B = M.BULB, W = M.WARM;
      if (id === 'house') return { truth: 'ins', hint: '시간이 지난 뒤 따뜻함이 더 많이 남은 집은 어느 쪽인가요?', rows: [['안 함', W[0][4], 9, W[0][4] + '칸'], ['단열함', W[1][4], 9, W[1][4] + '칸']] };
      if (id === 'heat') return { truth: 'old', hint: '열로 나온 칸 수를 비교해 보세요.', rows: [['백열', B[0].heat, 9, '열 ' + B[0].heat + '칸'], ['LED', B[1].heat, 9, '열 ' + B[1].heat + '칸']] };
      return { truth: 'led', hint: '쓴 전기의 칸 수가 더 적은 전구는 어느 쪽인가요?', rows: [0, 1].map(function (v) { var n = B[v].light + B[v].heat; return [['백열', 'LED'][v], n, 9, n + '칸']; }) };
    },
    missing: { bulb: '두 전구를 모두 실험한 기록이 아직 없어요.', heat: '두 전구를 모두 실험한 기록이 아직 없어요.', house: '두 집을 모두 실험한 기록이 아직 없어요.' },
    back: function (e, id) { e.lab.tab = id === 'house' ? 'house' : 'bulb'; },
    cardRows: function (e) {
      var T = C.labs[3].tests, keep = e.records.slice().sort(function (a, b) { return a.k < b.k ? -1 : a.k > b.k ? 1 : a.v - b.v; });
      return { max: 9, total: keep.length, list: keep.map(function (r) { return { group: T[r.k].name, text: T[r.k].options[r.v] + (r.k === 'bulb' ? ', 쓴 전기' : ', 남은 따뜻함'), out: r.out }; }) };
    }
  };

  // ---------- 실험 ④ ----------
  var four = {
    fresh: function () { return { stock: M.FULL, fix: 0, log: [], power: 'mix', use: 1, build: 0 }; },
    view: function (e) {
      var U = window.UI, L = C.labs[4], s = e.lab, t = s.log.length, over = t === M.DAYS.length, last = s.log[t - 1], day = M.DAYS[Math.min(t, 4)];
      var msg = !last ? '첫 번째 차례의 선택을 해 보세요.' : last.turn + 1 + '번째 차례: ' + (last.lack ? '에너지가 ' + last.lack + '칸 모자랐어요. ' : '필요한 에너지를 모두 만들었어요. ') + '주민은 ' + L.lives[last.life] + '.';
      var panel = over
        ? '<h2>5번의 차례를 마쳤어요</h2><p>남은 한정된 자원은 <b>' + s.stock + '칸</b>이에요. 주민이 편안했던 차례는 <b>' + s.log.filter(function (x) { return x.life === 3; }).length + '번</b>이에요.</p><p>다른 선택을 하면 어떻게 될까요?</p>' + U.btn('lab', '다시 운영해 보기', 'wide', 'data-id="again"')
        : '<h2>' + (t + 1) + '번째 차례</h2><p class="same"><b>날씨 ' + L.days[day.id] + '</b> 재생에너지 ' + day.make + '칸을 만들 수 있어요.</p>' +
          cond('발전 방식', 'power', L.powers.map(function (p) { return [p.id, p.text]; }), s.power) + cond('에너지 사용량', 'use', list(L.uses.map(function (x, i) { return x + ' ' + M.need(i, s.fix) + '칸'; })), String(s.use)) +
          cond('시설 개선 (' + s.fix + '/' + M.MAXFIX + '번 함)', 'build', list(L.builds), String(s.build), s.fix >= M.MAXFIX || !s.stock) + '<p class="note">' + L.buildNote + '</p>' + U.btn('lab', '이 선택으로 운영하기', 'main wide', 'data-id="run"');
      return '<div class="lab"><section class="stage"><div class="scene"><div class="v-world" id="town"></div></div>' + meter(U.bars(s.stock, M.FULL), '남은 한정된 자원 ' + s.stock + '칸<br>' + msg) + '<p class="note">' + C.modelNote + ' ' + L.rule + '</p>' +
        (t ? '<div class="panel">' + log(['차례', '선택', '남은 자원', '생활'], s.log.slice().reverse().map(function (x) { return [x.turn + 1 + ' ' + L.days[x.day], four.words(x), x.stock + '칸', L.lives[x.life]]; })) + '</div>' : '') +
        '</section><section class="panel">' + panel + '</section></div>';
    },
    words: function (x) { var L = C.labs[4]; return L.powers.filter(function (p) { return p.id === x.power; })[0].text + ', ' + L.uses[x.use] + (x.build ? ', 개선' : ''); },
    // 마을 그림에 이번 차례의 날씨와 고른 발전 방식을 보여 준다.
    town: function (e) {
      var s = e.lab, t = s.log.length, last = s.log[t - 1];
      return { weather: t ? M.DAYS[Math.min(t, 4)].id : 'clear', station: s.power === 'fossil' ? '' : 'mix', fossil: s.power !== 'renew', smoke: s.power !== 'renew' && s.stock > 0, lit: !last || last.life > 1 };
    },
    act: function (e, id, val, api) {
      var s = e.lab;
      if (id === 'power') s.power = val;
      if (id === 'use' || id === 'build') s[id] = Number(val);
      if (id === 'again') e.lab = four.fresh();
      if (id === 'run') {
        var r = M.townTurn({ turn: s.log.length, stock: s.stock, fix: s.fix }, s);
        s.log.push(r); s.stock = r.stock; s.fix += r.build; s.build = 0;
        if (s.log.length === M.DAYS.length) e.records.push({ log: s.log.slice(), stock: s.stock });
      }
      api.save(); api.refresh();
    },
    ready: function (e) { return e.records.length ? '' : '5번의 차례를 모두 마쳐 주세요.'; },
    turns: function (e) { return e.records.reduce(function (a, r) { return a.concat(r.log); }, []); },
    evidence: function (e, id) {
      var all = four.turns(e), L = C.labs[4], best = null;
      if (id === 'stock') {
        e.records.forEach(function (r) {
          var f = r.log.filter(function (x) { return x.power === 'fossil' && x.burn > 0; });
          if (f.length && (!best || f.length > best.length)) best = f;
        });
        if (!best) return null;
        var a = best[0].before, b = best[best.length - 1].stock;
        return { truth: 'less', hint: '자원을 쓰기 전과 쓴 뒤의 칸 수를 비교해 보세요.', rows: [['쓰기 전', a, 10, a + '칸'], ['쓴 뒤', b, 10, b + '칸']] };
      }
      if (id === 'fix') {
        [0, 1, 2].forEach(function (u) {
          var l = all.filter(function (x) { return x.use === u; }).sort(function (x, y) { return x.fix - y.fix; });
          if (l.length && l[0].fix < l[l.length - 1].fix && (!best || l[l.length - 1].fix - l[0].fix > best[1].fix - best[0].fix)) best = [l[0], l[l.length - 1]];
        });
        return best && { truth: 'less', hint: '‘' + L.uses[best[0].use] + '’로 똑같이 썼을 때 필요한 칸 수가 어떻게 달라졌나요?', rows: [['개선 전', best[0].need, 10, best[0].need + '칸'], ['개선 뒤', best[1].need, 10, best[1].need + '칸']] };
      }
      var sky = all.filter(function (x) { return x.power !== 'fossil'; }).sort(function (x, y) { return x.can - y.can; });
      if (!sky.length || sky[0].can === sky[sky.length - 1].can) return null;
      return { truth: 'diff', hint: '날씨가 다를 때 만들 수 있는 칸 수가 같은가요?', rows: [sky[0], sky[sky.length - 1]].map(function (x) { return [L.days[x.day].replace('바람 강함', '바람'), x.can, 10, x.can + '칸']; }) };
    },
    missing: { stock: '‘한정된 자원’만으로 전기를 만든 기록이 아직 없어요.', fix: '사용량은 같고 시설만 개선한 기록이 아직 없어요.', sky: '서로 다른 날씨에 재생에너지를 쓴 기록이 아직 없어요.' },
    back: function (e) { if (e.lab.log.length === M.DAYS.length) e.lab = four.fresh(); },
    cardRows: function (e) {
      var L = C.labs[4], from = Math.max(0, e.records.length - 2), rows = [];
      e.records.slice(from).forEach(function (r, i) {
        r.log.forEach(function (x) { rows.push({ group: '시도' + (from + i + 1), text: L.days[x.day] + ', ' + four.words(x), out: x.stock }); });
      });
      return { max: 10, total: e.records.length * 5, list: rows };
    }
  };

  var LAB = { 1: one, 3: three, 4: four };
  return {
    get: function (id) { return LAB[id]; },
    fresh: function (id) { return { step: 'predict', pred: {}, reason: '', records: [], judge: {}, choice: '', explain: '', date: '', lab: LAB[id].fresh() }; },
    busy: function () { return !!anim; },
    stop: function () { anim = null; }
  };
})();
