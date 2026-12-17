(function () {
  'use strict';
  var C = window.CONTENT, M = window.MODEL, S = window.SCENES, CARD = window.CARD, V = window.VILLAGE, L = window.LABS;
  var KEY = 'energy-village-v1';
  var app = document.getElementById('app'), dlg = document.getElementById('dialog');
  var canSave = true, state = load(), screen = 'start', timer = null, cardBlob = null, cardUrl = null, stopScene = null;

  // ---------- 저장 ----------
  function newExp() {
    return {
      step: 'predict', pred: {}, reason: '', method: 'solar',
      cond: { solar: { time: 1, sun: 0 }, wind: { wind: 1 }, water: { amount: 0, height: 0 } },
      records: [], last: {}, judge: {}, choice: '', explain: '', date: ''
    };
  }
  function blank() { return { nick: '', station: '', exp2: newExp() }; }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.nick && s.exp2) return s;
    } catch (e) { /* 저장된 값이 없거나 읽을 수 없으면 새로 시작한다 */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); canSave = true; } catch (e) { canSave = false; }
  }

  // ---------- 공통 ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function byId(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  // 지금 하고 있는 실험(1~4)의 기록과 문구
  function cur() { return state.cur || 2; }
  function ex(id) {
    if (!state['exp' + id]) state['exp' + id] = id === 2 ? newExp() : L.fresh(id);
    return state['exp' + id];
  }
  function E() { return ex(cur()); }
  function isDone(id) { return id === 2 ? !!state.station : !!(state.done && state.done[id]); }
  function isOpen(id) { return id < 4 || [1, 2, 3].every(isDone); }
  function spec() {
    if (cur() !== 2) return C.labs[cur()];
    return {
      question: C.question, notebookTitle: '우리 마을 수첩', notebook: C.village, choices: C.choices, starters: C.starters, finish: '발전소 짓기',
      choiceAsk: '우리 마을에 어떤 발전 방식이 알맞나요?', writeAsk: '실험 결과와 마을 수첩을 근거로 까닭을 써 보세요.',
      cardAsk: '우리 마을에 알맞은 방식: ', cardTitle: '나의 예상: 전기의 양은', cardNote: '칸 수는 같은 발전 방식 안에서만 비교해요.',
      predictions: C.predictions.map(function (p) { return { id: p.id, tag: C.methods[p.method].name, text: p.text + ' 전기의 양은', short: p.text, options: C.predictionOptions }; })
    };
  }
  // 예상을 확인할 수 있는 실험 기록. 없으면 null. rows: [이름, 칸 수, 전체 칸, 글자]
  function evidence(id) {
    if (cur() !== 2) return L.get(cur()).evidence(E(), id);
    var p = byId(C.predictions, id), pair = M.fairPair(E().records, p.method, id), d = byId(C.methods[p.method].conds, id);
    return pair && {
      truth: M.trend(pair), hint: '두 막대를 다시 보세요. ' + d.name + ' 조건이 바뀔 때 칸 수는 어떻게 달라졌나요?',
      rows: [pair.low, pair.high].map(function (r) { return [d.options[r.c[id]], r.out, M.MAX, r.out + '칸']; })
    };
  }
  function missing(id) {
    if (cur() !== 2) return L.get(cur()).missing[id];
    return byId(C.methods[byId(C.predictions, id).method].conds, id).name + '만 바꾼 기록이 아직 없어요.';
  }
  function btn(act, label, cls, extra) {
    return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '" ' + (extra || '') + '>' + label + '</button>';
  }
  function choice(act, val, label, on, extra) {
    return '<button type="button" class="opt" data-act="' + act + '" data-val="' + val + '" aria-pressed="' + on + '" ' + (extra || '') + '>' + label + '</button>';
  }
  function bars(n, max) {
    var s = '';
    for (var i = 0; i < (max || M.MAX); i++) s += '<i class="' + (i < n ? 'on' : '') + '"></i>';
    return '<span class="bars" aria-hidden="true">' + s + '</span>';
  }
  // labs.js에서 함께 쓰는 화면 조각
  window.UI = { btn: btn, choice: choice, bars: bars };
  function go(name) {
    clearTimeout(timer); timer = null; L.stop();
    screen = name; render();
    window.scrollTo(0, 0);
    var h = app.querySelector('h1'); if (h) h.focus();
  }
  // 같은 화면을 다시 그릴 때 누른 버튼의 초점을 유지한다.
  function refresh() {
    var a = document.activeElement, sel = null;
    if (a && a.dataset && a.dataset.act) {
      sel = '[data-act="' + a.dataset.act + '"]' + (a.dataset.id ? '[data-id="' + a.dataset.id + '"]' : '') + (a.dataset.val ? '[data-val="' + a.dataset.val + '"]' : '');
    }
    render();
    var t = sel && app.querySelector(sel); if (t) t.focus({ preventScroll: true });
  }
  function ask(title, body, buttons) {
    dlg.innerHTML = '<h2>' + title + '</h2><div>' + body + '</div><div class="row end">' + buttons + '</div>';
    if (!dlg.open) dlg.showModal();
  }

  var STEPS = [['predict', '예상하기', 3], ['lab', '실험하기', 10], ['explain', '설명하기', 5], ['card', '결과 카드', 2]];
  function frame(step, title, body) {
    var at = STEPS.map(function (s) { return s[0]; }).indexOf(step);
    return '<header class="top">' + btn('home', '마을로', 'quiet') +
      '<ol class="steps">' + STEPS.map(function (s, i) {
        return '<li class="' + (i < at ? 'done' : i === at ? 'now' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '>' + s[1] + '<small>약 ' + s[2] + '분</small></li>';
      }).join('') + '</ol></header>' +
      '<main class="page"><h1 tabindex="-1">' + title + '</h1>' + body + '</main>';
  }

  // ---------- 화면 ----------
  var views = {
    start: function () {
      var old = !!state.nick;
      return '<main class="start"><div class="start-scene"><img src="images/app/intro_bg.webp" alt=""></div><div class="start-box">' +
        '<h1 tabindex="-1">' + C.title + '</h1><p class="lead">실험으로 알아낸 만큼 마을에 불이 켜져요.</p>' +
        (old
          ? '<div class="row">' + btn('resume', esc(state.nick) + '의 마을 이어하기', 'main') + btn('ask-reset', '새로 시작', 'quiet') + '</div>'
          : '<form id="nick-form"><label for="nick">별명을 정해 주세요</label><div class="row"><input id="nick" maxlength="10" autocomplete="off" required><button class="btn main">마을로 들어가기</button></div>' +
            '<p class="note">진짜 이름은 쓰지 않아요.</p></form>') +
        '<p class="note">기록은 이 태블릿에만 저장돼요. 브라우저 기록을 지우면 마을도 사라져요.</p></div></main>';
    },

    home: function () {
      var head = isDone(4) ? '우리 마을이 완성됐어요' : state.station ? '우리 마을에 발전소가 생겼어요' : '마을에 아직 전기가 없어요';
      return '<header class="top"><strong class="brand"><img src="images/app/favicon_192.png" alt="">' + esc(state.nick) + '의 에너지 마을</strong>' + btn('settings', '안내와 설정', 'quiet') + '</header>' +
        '<main class="home"><div class="village"><div class="v-world" id="world"></div></div><div class="home-body">' +
        (canSave ? '' : '<p class="warn">이 브라우저에서는 기록을 저장할 수 없어요. 창을 닫으면 처음부터 시작해요.</p>') +
        '<div class="home-head"><h1 tabindex="-1">' + head + '</h1>' +
        '<p class="v-note"><b id="v-label"></b><span id="v-caption"></span></p></div>' +
        '<ul class="exps">' + C.experiments.map(function (x) {
          var name = '<b>실험 ' + x.id + (isDone(x.id) ? ' 완료' : '') + '</b><span>' + x.name + '</span>', e = state['exp' + x.id], val = 'data-val="' + x.id + '"';
          if (!isOpen(x.id)) return '<li class="exp off">' + name + '<em>실험 1, 2, 3을 마치면 열려요.</em></li>';
          var started = e && Object.keys(e.pred).length > 0;
          return '<li class="exp on">' + name + '<div class="row">' + (isDone(x.id) && e.step === 'card'
            ? btn('open-exp', '결과 카드', 'main', val) + btn('again', '다시 하기', 'quiet', val)
            : btn('open-exp', started ? '이어서 하기' : '시작하기', 'main', val)) + '</div></li>';
        }).join('') + '</ul></div></main>';
    },

    predict: function () {
      var e = E(), s = spec(), ok = s.predictions.every(function (p) { return e.pred[p.id]; });
      return frame('predict', s.question,
        '<p class="lead">실험하기 전에 먼저 예상해 보세요. 틀려도 괜찮아요.</p><div class="preds">' +
        s.predictions.map(function (p) {
          return '<div class="pred" role="group" aria-label="' + p.text + '"><span><b>' + p.tag + '</b>' + p.text + '</span><div class="opts">' +
            p.options.map(function (o) { return choice('pred', o.id, o.text, e.pred[p.id] === o.id, 'data-id="' + p.id + '"'); }).join('') + '</div></div>';
        }).join('') + '</div>' +
        '<label for="reason">그렇게 예상한 까닭 <span class="note">(쓰지 않아도 돼요)</span></label>' +
        '<textarea id="reason" rows="2" maxlength="120" data-field="reason">' + esc(e.reason) + '</textarea>' +
        '<div class="row end">' + (ok ? '' : '<span class="note">' + ['', '한', '두', '세', '네'][s.predictions.length] + ' 가지를 모두 골라 주세요.</span>') + btn('to-lab', '실험하러 가기', 'main', ok ? '' : 'disabled') + '</div>');
    },

    lab: function () {
      if (cur() !== 2) {
        var lab = L.get(cur()), wait = lab.ready(E());
        return frame('lab', spec().labTitle, lab.view(E()) + '<div class="row end">' + (wait ? '<span class="note">' + wait + '</span>' : '') + btn('to-explain', '결과 설명하러 가기', 'main', wait || L.busy() ? 'disabled' : '') + '</div>');
      }      var e = state.exp2, m = e.method, D = C.methods[m], c = e.cond[m];
      var last = e.last[m], out = last && !M.changed(last, c).length ? M.output(m, c) : null;
      var busy = timer !== null, ready = hasPair();
      var result = busy ? '전기를 만드는 중이에요…' : out === null ? '조건을 정하고 실험해 보세요.' : out === 0 ? '0칸. ' + D.zero : '전기 ' + out + '칸을 만들었어요.';
      return frame('lab', '조건을 바꾸며 전기의 양을 비교해 보세요',
        '<div class="opts tabs">' + Object.keys(C.methods).map(function (k) { return choice('method', k, C.methods[k].name, k === m, busy ? 'disabled' : ''); }).join('') + '</div>' +
        '<div class="lab"><section class="stage"><div class="scene">' + S[m](c, busy ? null : out) + '</div>' +
        '<div class="meter"><span class="meter-q">' + (out === null || busy ? '<b class="unknown">?</b>' : bars(out)) + '</span><p role="status">' + result + '</p></div>' +
        '<p class="note">' + C.modelNote + ' ' + C.compareNote + '</p></section>' +
        '<section class="panel"><h2>바꿀 조건</h2>' + D.conds.map(function (d) {
          var off = busy || (m === 'solar' && d.id === 'sun' && c.time === 0);
          return '<div class="cond" role="group" aria-label="' + d.name + '"><span>' + d.name + '</span><div class="opts">' +
            d.options.map(function (o, i) { return choice('cond', i, o, c[d.id] === i, 'data-id="' + d.id + '"' + (off ? ' disabled' : '')); }).join('') + '</div></div>';
        }).join('') + btn('run', '이 조건으로 실험하기', 'main wide', busy || out !== null ? 'disabled' : '') +
        '<h2>실험 기록</h2>' + table(m) + '</section></div>' +
        '<div class="row end">' + (ready ? '' : '<span class="note">같은 발전 방식에서 한 조건만 바꾼 기록이 두 개 있어야 해요.</span>') + btn('to-explain', '결과 설명하러 가기', 'main', ready && !busy ? '' : 'disabled') + '</div>');
    },

    explain: function () {
      var e = E(), s = spec(), ok = canFinish();
      return frame('explain', '예상과 실험 결과를 비교해 설명해 보세요',
        '<div class="judges" style="--n:' + s.predictions.length + '">' + s.predictions.map(function (p) {
          var v = evidence(p.id), o = byId(p.options, e.pred[p.id]), j = e.judge[p.id];
          var head = '<div><b>' + p.tag + '</b><p>' + p.text + '</p><p>나의 예상: <strong>' + o.text + '</strong></p></div>';
          if (!v) return '<section class="judge">' + head + '<p class="note">' + missing(p.id) + '</p>' + btn('back-lab', '더 실험하기', 'quiet', 'data-val="' + p.id + '"') + '</section>';
          return '<section class="judge">' + head + '<div class="proof">' + v.rows.map(function (r) {
            return '<div><span>' + r[0] + '</span>' + (r[1] === null ? '' : bars(r[1], r[2])) + '<span>' + r[3] + '</span></div>';
          }).join('') + '</div><div class="opts" role="group" aria-label="예상과 비교">' + choice('judge', 'same', '예상과 같아요', j === 'same', 'data-id="' + p.id + '"') + choice('judge', 'diff', '예상과 달라요', j === 'diff', 'data-id="' + p.id + '"') + '</div>' +
            (j && j !== (v.truth === e.pred[p.id] ? 'same' : 'diff') ? '<p class="hint" role="status">' + v.hint + '</p>' : '') + '</section>';
        }).join('') + '</div>' +
        '<div class="write"><section class="notebook"><h2>' + s.notebookTitle + '</h2><ul>' + s.notebook.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></section>' +
        '<section>' + (s.choices ? '<h2>' + s.choiceAsk + '</h2><div class="opts">' + s.choices.map(function (x) { return choice('choose', x.id, x.text, e.choice === x.id); }).join('') + '</div>' : '') +
        '<label for="explain">' + s.writeAsk + '</label><div class="starters">' + s.starters.map(function (t, i) { return btn('starter', t.trim() + ' …', 'chip', 'data-val="' + i + '"'); }).join('') + '</div>' +
        '<textarea id="explain" rows="4" maxlength="200" data-field="explain">' + esc(e.explain) + '</textarea></section></div>' +
        '<div class="row end"><span class="note" id="todo">' + todo() + '</span>' + btn('back-lab', '실험으로 돌아가기', 'quiet') + btn('finish', s.finish, 'main', ok ? '' : 'disabled') + '</div>');
    },
    card: function () {
      return frame('card', '결과 카드가 완성됐어요',
        '<p class="lead">이미지로 저장해서 선생님이 알려 준 곳에 올려 주세요.</p><div class="card-view"><img id="card-img" hidden alt="나의 예상, 실험 결과, 나의 설명이 담긴 결과 카드"></div>' +
        '<p role="status" id="card-msg" class="note">카드를 그리고 있어요. 잠시만 기다려 주세요.</p><div class="row end">' + btn('edit', '설명 고치기', 'quiet') + '<span id="share-slot"></span>' + btn('download', '이미지 저장', 'main', 'disabled') + btn('home', '마을 보러 가기', 'main') + '</div>');
    }
  };

  function table(m) {
    var all = state.exp2.records, rs = all.filter(function (r) { return r.m === m; });
    if (!rs.length) return '<p class="note">아직 기록이 없어요.</p>';
    return '<div class="log"><table><thead><tr><th>조건</th><th>만든 전기</th></tr></thead><tbody>' + rs.slice().reverse().map(function (r) {
      return '<tr><td>' + CARD.condText(r) + '</td><td>' + bars(r.out) + '<span>' + r.out + '칸</span></td></tr>';
    }).join('') + '</tbody></table></div>';
  }
  function checked() { return spec().predictions.filter(function (p) { return evidence(p.id); }); }
  function hasPair() { return checked().length > 0; }
  function todo() {
    var e = E(), s = spec();
    if (checked().some(function (p) { return !e.judge[p.id]; })) return '예상과 결과가 같은지 먼저 골라 주세요.';
    if (s.choices && !e.choice) return cur() === 2 ? '알맞은 발전 방식을 골라 주세요.' : '무엇을 바꿀지 골라 주세요.';
    if (e.explain.trim().length < C.minExplain) return '설명을 ' + C.minExplain + '글자 이상 써 주세요.';
    return '';
  }
  function canFinish() { return hasPair() && !todo(); }

  function render() {
    if (V.current) { V.current.destroy(); V.current = null; }
    if (stopScene) { stopScene(); stopScene = null; }
    app.innerHTML = views[screen]();
    document.body.dataset.screen = screen;
    if (screen === 'card') makeCard();
    if (screen === 'home') showVillage();
    if (screen === 'lab' && cur() === 2) stopScene = S.start(app.querySelector('.scene'), motionOn());
    if (screen === 'lab' && cur() !== 2) {
      app.querySelector('.scene').classList.toggle('v-still', !motionOn());
      if (cur() === 4) V.current = V.mount(document.getElementById('town'), { motion: motionOn(), lab: L.get(4).town(E()), parts: parts(), label: {}, caption: {} });
    }
  }

  // 따로 정하지 않았으면 태블릿의 '동작 줄이기' 설정을 따른다.
  function motionOn() {
    return typeof state.motion === 'boolean' ? state.motion : !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  // 실험을 마쳐서 마을에 생긴 것
  function parts() { return [1, 3, 4].filter(isDone).map(String); }
  function showVillage() {
    var seen = state.seen || [], now = parts(), fresh = now.filter(function (n) { return seen.indexOf(n) < 0; });
    if (state.station && state.built !== state.station) fresh.push('station');
    V.current = V.mount(document.getElementById('world'), {
      station: state.station, parts: now, motion: motionOn(), build: fresh,
      label: document.getElementById('v-label'), caption: document.getElementById('v-caption')
    });
    if (fresh.length) { state.built = state.station; state.seen = now; save(); }
  }

  function makeCard() {
    var e = E(), s = spec(), ch = s.choices && byId(s.choices, e.choice);
    var cv = CARD.draw({
      title: cardTitle(), nick: state.nick, date: e.date, predTitle: s.cardTitle || '나의 예상', reason: e.reason,
      preds: s.predictions.map(function (p) { var o = byId(p.options, e.pred[p.id]); return { text: p.short, option: o ? o.text : '', judge: evidence(p.id) ? e.judge[p.id] : '' }; }),
      note: s.cardNote, rows: cur() === 2 ? CARD.rows(e.records, 10) : L.get(cur()).cardRows(e), ask: s.cardAsk + (ch ? ch.text : ''), explain: e.explain
    });    var img = document.getElementById('card-img');
    cardBlob = null;
    cv.toBlob(function (blob) {
      if (!document.body.contains(img)) return; // 그사이 다른 화면으로 옮긴 경우
      if (!blob) { document.getElementById('card-msg').textContent = '이미지를 만들지 못했어요. 마을로 갔다가 다시 열어 주세요.'; return; }
      if (cardUrl) URL.revokeObjectURL(cardUrl);
      cardBlob = blob; cardUrl = URL.createObjectURL(blob); img.src = cardUrl; img.hidden = false;
      document.getElementById('card-msg').textContent = '';
      app.querySelector('[data-act="download"]').disabled = false;
      if (navigator.canShare && navigator.canShare({ files: [cardFile()] })) document.getElementById('share-slot').innerHTML = btn('share', '공유하기', 'quiet');
    }, 'image/png');
  }
  function cardTitle() { return byId(C.experiments, cur()).name; }
  function cardName() { return '에너지마을_' + cardTitle().replace(/ /g, '') + '_' + state.nick.replace(/[\\/:*?"<>|]/g, '') + '.png'; }
  function cardFile() { return new File([cardBlob], cardName(), { type: 'image/png' }); }

  function run() {
    var e = E(), m = e.method, c = Object.assign({}, e.cond[m]);
    dlg.close();
    timer = setTimeout(function () {
      timer = null;
      e.records.push({ m: m, c: c, out: M.output(m, c) });
      e.last[m] = c;
      save(); refresh();
      var b = app.querySelector('[data-act="cond"][aria-pressed="true"]'); if (b) b.focus({ preventScroll: true });
    }, 1100);
    refresh();
  }

  // ---------- 동작 ----------
  var acts = {
    resume: function () { go('home'); },
    home: function () { go('home'); },
    'open-exp': function (d) { state.cur = Number(d.val); ex(cur()); save(); go(E().step); },
    again: function (d) { state.cur = Number(d.val); state['exp' + cur()] = null; ex(cur()); save(); go('predict'); },
    pred: function (d) { E().pred[d.id] = d.val; save(); refresh(); },
    'to-lab': function () { E().step = 'lab'; save(); go('lab'); },
    method: function (d) { E().method = d.val; save(); refresh(); },
    cond: function (d) { E().cond[E().method][d.id] = Number(d.val); save(); refresh(); },
    run: function () {
      var e = E(), last = e.last[e.method];
      if (last && M.changed(last, e.cond[e.method]).length > 1) {
        ask('조건을 두 가지 바꾸었어요', '<p>전기의 양이 달라지면, 무엇 때문인지 알 수 있을까요?</p>', btn('run-anyway', '그대로 실험하기', 'quiet') + btn('undo-cond', '한 가지만 바꾸기', 'main'));
      } else run();
    },
    'run-anyway': run,
    'undo-cond': function () {
      var e = E(); e.cond[e.method] = Object.assign({}, e.last[e.method]);
      save(); dlg.close(); refresh();
    },
    lab: function (d) {
      L.get(cur()).act(E(), d.id, d.val, {
        save: save, refresh: refresh, motion: motionOn,
        after: function (ms, fn) { clearTimeout(timer); timer = setTimeout(function () { timer = null; fn(); }, ms); }
      });
    },
    'to-explain': function () { E().step = 'explain'; save(); go('explain'); },
    'back-lab': function (d) { if (d.val) { if (cur() === 2) E().method = byId(C.predictions, d.val).method; else L.get(cur()).back(E(), d.val); } E().step = 'lab'; save(); go('lab'); },
    judge: function (d) { E().judge[d.id] = d.val; save(); refresh(); },
    choose: function (d) { E().choice = d.val; save(); refresh(); },
    starter: function (d) {
      var t = document.getElementById('explain'), add = spec().starters[d.val];
      if (t.value && !/\s$/.test(t.value)) add = ' ' + add;
      t.value = (t.value + add).slice(0, t.maxLength);
      t.focus(); t.dispatchEvent(new Event('input', { bubbles: true }));
    },
    finish: function () {
      var e = E(), n = new Date();
      if (!canFinish()) return;
      e.step = 'card'; e.date = n.getFullYear() + '년 ' + (n.getMonth() + 1) + '월 ' + n.getDate() + '일';
      if (cur() === 2) state.station = e.choice; else { state.done = state.done || {}; state.done[cur()] = true; }
      save(); go('card');
    },
    edit: function () { E().step = 'explain'; save(); go('explain'); },
    download: function () {
      var a = document.createElement('a'); a.href = cardUrl; a.download = cardName();
      document.body.appendChild(a); a.click(); a.remove();
      document.getElementById('card-msg').textContent = '저장을 시작했어요. 저장되지 않으면 카드 그림을 길게 눌러 저장해 주세요.';
    },
    share: function () { navigator.share({ files: [cardFile()] }).catch(function () { /* 공유를 취소한 경우 */ }); },
    settings: function () {
      ask('안내와 설정', '<p>실험은 예상하기, 실험하기, 설명하기, 결과 카드 순서로 진행해요. 중간에 나가도 이어서 할 수 있어요.</p><p>기록은 이 태블릿의 브라우저에만 저장돼요. 브라우저 기록을 지우면 마을도 사라져요.</p>' +
        '<p>마을 그림은 AI로 만들었어요. ' + C.modelNote + '</p>' +
        '<div class="row"><b>마을의 움직임</b>' + choice('motion', 'on', '켜기', motionOn()) + choice('motion', 'off', '끄기', !motionOn()) + '</div>',
        btn('ask-reset', '기록 지우기', 'danger') + btn('close', '닫기', 'main'));
    },
    motion: function (d) {
      state.motion = d.val === 'on'; save(); render(); acts.settings();
      dlg.querySelector('[data-act="motion"][data-val="' + d.val + '"]').focus();
    },
    'ask-reset': function () {
      ask('기록을 모두 지울까요?', '<p>' + esc(state.nick) + '의 마을과 실험 기록이 사라지고 되돌릴 수 없어요.</p>', btn('close', '지우지 않기', 'main') + btn('reset', '모두 지우기', 'danger'));
    },
    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) { /* 저장소를 쓸 수 없는 브라우저 */ }
      state = blank(); dlg.close(); go('start');
    },
    close: function () { dlg.close(); }
  };

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (b && !b.disabled) acts[b.dataset.act](b.dataset);
  });
  document.addEventListener('input', function (ev) {
    var f = ev.target.dataset.field;
    if (!f) return;
    E()[f] = ev.target.value; save();
    if (f === 'explain') {
      document.getElementById('todo').textContent = todo();
      app.querySelector('[data-act="finish"]').disabled = !canFinish();
    }
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var n = document.getElementById('nick').value.trim();
    if (!n) return;
    state.nick = n; save(); go('home');
  });

  render();
})();
