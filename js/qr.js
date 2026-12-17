// 짧은 주소(32바이트 이하)를 QR 코드로 만든다. 버전 3(29 x 29칸), 오류 복원 Q(약 25%).
// 외부 서비스를 쓰지 않으며, 규격은 ISO/IEC 18004를 따른다.
window.QR = (function () {
  var N = 29, DATA = 17, EC = 18; // 한 변의 칸 수, 블록(2개)마다 데이터와 오류 복원 바이트 수

  function bin(v, n) { var s = v.toString(2); while (s.length < n) s = '0' + s; return s; }
  function mul(a, b) { var r = 0; while (b) { if (b & 1) r ^= a; a <<= 1; if (a & 256) a ^= 0x11d; b >>= 1; } return r; }

  function ecOf(block) {
    var gen = [1], root = 1, i, j;
    for (i = 0; i < EC; i++) {
      var g = gen.concat(0);
      for (j = 0; j < gen.length; j++) g[j + 1] ^= mul(gen[j], root);
      gen = g; root = mul(root, 2);
    }
    var r = block.slice(); for (i = 0; i < EC; i++) r.push(0);
    for (i = 0; i < block.length; i++) { var f = r[i]; for (j = 0; j < gen.length; j++) r[i + j] ^= mul(gen[j], f); }
    return r.slice(block.length);
  }

  function streamOf(text) {
    var bytes = unescape(encodeURIComponent(text)).split('').map(function (c) { return c.charCodeAt(0); });
    if (bytes.length > 32) throw new Error('주소가 너무 길어요.');
    var bits = '0100' + bin(bytes.length, 8) + bytes.map(function (b) { return bin(b, 8); }).join('') + '0000', d = [], i;
    bits = bits.slice(0, DATA * 16); while (bits.length % 8) bits += '0';
    for (i = 0; i < bits.length; i += 8) d.push(parseInt(bits.substr(i, 8), 2));
    for (i = 0; d.length < DATA * 2; i++) d.push(i % 2 ? 0x11 : 0xec);
    var a = d.slice(0, DATA), b = d.slice(DATA), ea = ecOf(a), eb = ecOf(b), out = [];
    for (i = 0; i < DATA; i++) out.push(a[i], b[i]);
    for (i = 0; i < EC; i++) out.push(ea[i], eb[i]);
    return out.map(function (v) { return bin(v, 8); }).join('') + '0000000';
  }

  var MASK = [
    function (x, y) { return (x + y) % 2; }, function (x, y) { return y % 2; }, function (x) { return x % 3; }, function (x, y) { return (x + y) % 3; },
    function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2; }, function (x, y) { return x * y % 2 + x * y % 3; },
    function (x, y) { return (x * y % 2 + x * y % 3) % 2; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2; }
  ];

  function build(stream, mask) {
    var m = [], fixed = [], i, a, b;
    for (i = 0; i < N; i++) { m.push([]); fixed.push([]); for (a = 0; a < N; a++) { m[i].push(0); fixed[i].push(0); } }
    function set(x, y, v) { if (x >= 0 && y >= 0 && x < N && y < N) { m[y][x] = v ? 1 : 0; fixed[y][x] = 1; } }
    for (i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    [[3, 3], [N - 4, 3], [3, N - 4]].forEach(function (c) {
      for (a = -4; a <= 4; a++) for (b = -4; b <= 4; b++) { var r = Math.max(Math.abs(a), Math.abs(b)); set(c[0] + a, c[1] + b, r !== 2 && r !== 4); }
    });
    for (a = -2; a <= 2; a++) for (b = -2; b <= 2; b++) set(22 + a, 22 + b, Math.max(Math.abs(a), Math.abs(b)) !== 1);
    var info = 3 << 3 | mask, rem = info;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    var fmt = (info << 10 | rem) ^ 0x5412;
    function bit(k) { return fmt >>> k & 1; }
    for (i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i));
    for (i = 8; i < 15; i++) set(8, N - 15 + i, bit(i));
    set(8, N - 8, 1);
    var n = 0;
    for (var right = N - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var v = 0; v < N; v++) for (var j = 0; j < 2; j++) {
        var x = right - j, y = ((right + 1) & 2) === 0 ? N - 1 - v : v;
        if (!fixed[y][x]) m[y][x] = Number(stream.charAt(n++)) ^ (MASK[mask](x, y) === 0 ? 1 : 0);
      }
    }
    return m;
  }

  // 읽기 어려운 무늬가 적은 마스크를 고르기 위한 점수
  function cost(m) {
    var s = 0, dark = 0, x, y;
    [0, 1].forEach(function (turn) {
      for (var a = 0; a < N; a++) {
        var line = ''; for (var b = 0; b < N; b++) line += turn ? m[b][a] : m[a][b];
        (line.match(/0{5,}|1{5,}/g) || []).forEach(function (r) { s += r.length - 2; });
        for (b = 0; b + 11 <= N; b++) { var w = line.substr(b, 11); if (w === '10111010000' || w === '00001011101') s += 40; }
      }
    });
    for (y = 0; y < N; y++) for (x = 0; x < N; x++) {
      dark += m[y][x];
      if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) s += 3;
    }
    return s + Math.floor(Math.abs(dark * 20 - N * N * 10) / (N * N)) * 10;
  }

  function make(text) {
    var stream = streamOf(text), best = null, low = Infinity;
    for (var k = 0; k < 8; k++) { var m = build(stream, k), c = cost(m); if (c < low) { low = c; best = m; } }
    return best;
  }

  // 둘레에 4칸의 흰 여백을 두고 그린다.
  function draw(canvas, text, cell) {
    var m = make(text), g = canvas.getContext('2d');
    canvas.width = canvas.height = (N + 8) * cell;
    g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = '#10233f';
    m.forEach(function (row, y) { row.forEach(function (v, x) { if (v) g.fillRect((x + 4) * cell, (y + 4) * cell, cell, cell); }); });
  }

  return { make: make, draw: draw };
})();
