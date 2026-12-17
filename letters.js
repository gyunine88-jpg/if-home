// 내 편지 보기: 앱과 같은 Supabase 계정으로 로그인해, 앱이 올린 편지(letters/<회원 id>/<편지 id>/)를 보여 준다.
// 공개용 키라 페이지에 넣어도 된다(비밀 키는 절대 넣지 않는다). 남의 폴더는 서버 규칙(letters_storage.sql)이 막는다.
(function () {
  var SB_URL = 'https://icfwhhukywaewpywjgdg.supabase.co';
  var SB_KEY = 'sb_publishable_u06ziCIVEnmPZRECKcGnBA_o6mfNaGl';
  var KEY = 'if-web-account'; // 창을 닫으면 로그아웃되도록 sessionStorage에 둔다 (함께 쓰는 컴퓨터 대비)
  var $ = function (id) { return document.getElementById(id); };
  var ERR = { invalid_credentials: '이메일이나 비밀번호가 맞지 않아요.', email_not_confirmed: '아직 이메일 확인을 하지 않으셨어요.', over_request_rate_limit: '잠시 요청이 많았어요. 몇 분 뒤에 다시 해 주세요.' };

  function save(j) { sessionStorage.setItem(KEY, JSON.stringify({ access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at, user: { id: j.user.id, email: j.user.email, name: (j.user.user_metadata || {}).name || '' } })); }
  function acc() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }

  function auth(grant, body) {
    return fetch(SB_URL + '/auth/v1/token?grant_type=' + grant, { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(ERR[j.error_code || j.code] || '잠시 문제가 생겼어요. 다시 해 주세요.'); save(j); }); });
  }
  function token() {
    var a = acc();
    if (!a) return Promise.reject(new Error('relogin'));
    if (a.expires_at * 1000 - Date.now() > 60000) return Promise.resolve(a.access_token);
    return auth('refresh_token', { refresh_token: a.refresh_token }).then(function () { return acc().access_token; }, function () { sessionStorage.removeItem(KEY); throw new Error('relogin'); });
  }
  function api(method, path, body) {
    return token().then(function (t) {
      return fetch(SB_URL + '/storage/v1/object/' + path, { method: method, headers: { apikey: SB_KEY, Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmtDate(ms) { var d = new Date(ms); return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일'; }
  function mins(s) { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + '분 ' + (s % 60) + '초' : s + '초'; }

  function card(uid, m) {
    var c = el('article', 'lcard');
    c.appendChild(el('h2', null, (m.name || '받는 분') + '에게'));
    var bits = [m.relLabel, mins(m.duration), fmtDate(m.createdAt) + ' 만듦'];
    if (m.recipients && m.recipients.length) bits.push('받는 분: ' + m.recipients.join(', '));
    c.appendChild(el('p', 'soft', bits.filter(Boolean).join(' · ')));
    var play = el('button', 'btn', '영상 보기');
    play.type = 'button';
    play.addEventListener('click', function () {
      play.disabled = true; play.textContent = '불러오는 중…';
      var files = (m.files || []).map(function (f) { return f.file; });
      api('POST', 'sign/letters', { expiresIn: 3600, paths: files.map(function (f) { return uid + '/' + m.id + '/' + f; }) }).then(function (signed) {
        var urls = signed.map(function (s) { return SB_URL + '/storage/v1' + s.signedURL; });
        var v = el('video'); v.controls = true; v.playsInline = true; v.preload = 'metadata';
        var q = el('p', 'lq'); q.setAttribute('aria-live', 'polite');
        var i = 0;
        function load(n) { i = n; v.src = urls[n]; var f = m.files[n]; q.textContent = f && (f.text || (m.files.length > 1 ? f.label : '')) || ''; }
        v.addEventListener('ended', function () { if (i + 1 < urls.length) { load(i + 1); v.play(); } });
        load(0);
        // 이어 찍은 영상(version 2): 질문을 영상 위 자막으로 깐다 (전체 화면에서도 보이게)
        var mk = (m.markers || []).filter(function (k) { return k.ask; });
        if (mk.length) {
          q.textContent = '';
          var tr = v.addTextTrack('subtitles', '질문', 'ko');
          mk.forEach(function (k, n) {
            var end = n + 1 < mk.length ? mk[n + 1].t : Math.max(k.t + 1, m.duration || 0) + 3600;
            tr.addCue(new VTTCue(k.t, end, k.ask));
          });
          tr.mode = 'showing';
        }
        play.replaceWith(v);
        v.after(q);
        v.play().catch(function () {});
      }).catch(function (e) { if (e.message === 'relogin') return show(); play.disabled = false; play.textContent = '다시 시도'; alert('영상을 불러오지 못했어요. 잠시 뒤 다시 해 주세요.'); });
    });
    c.appendChild(play);
    return c;
  }

  function loadLetters() {
    var a = acc(), cards = $('cards'), st = $('state');
    cards.textContent = ''; st.textContent = '편지를 불러오고 있어요…';
    api('POST', 'list/letters', { prefix: a.user.id + '/', limit: 1000 }).then(function (dirs) {
      return Promise.all(dirs.map(function (d) {
        return api('GET', 'authenticated/letters/' + a.user.id + '/' + d.name + '/meta.json').catch(function () { return null; }); // 올리는 중인 편지는 meta.json이 아직 없다
      }));
    }).then(function (metas) {
      metas = metas.filter(Boolean).sort(function (x, y) { return y.createdAt - x.createdAt; });
      st.textContent = metas.length ? '편지 ' + metas.length + '통이 있어요.' : '아직 올라온 편지가 없어요. 앱에서 편지를 저장하고 인터넷에 연결되면 여기에 보여요.';
      metas.forEach(function (m) { cards.appendChild(card(a.user.id, m)); });
    }).catch(function (e) { if (e.message === 'relogin') return show(); st.textContent = '편지를 불러오지 못했어요. 잠시 뒤 새로고침해 주세요.'; });
  }

  function show() {
    var a = acc();
    $('login').hidden = !!a; $('mine').hidden = !a;
    if (a) { $('who').textContent = (a.user.name ? a.user.name + '님 · ' : '') + a.user.email; loadLetters(); }
  }

  $('lf').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var em = $('em').value.trim(), pw = $('pw').value, err = $('lerr'), btn = $('lbtn');
    if (!em || !pw) { err.textContent = '이메일과 비밀번호를 적어 주세요.'; return; }
    err.textContent = ''; btn.disabled = true; btn.textContent = '로그인하는 중…';
    auth('password', { email: em, password: pw }).then(function () { $('pw').value = ''; show(); }, function (e) {
      err.textContent = e.message === 'Failed to fetch' ? '인터넷 연결을 확인해 주세요.' : e.message;
    }).then(function () { btn.disabled = false; btn.textContent = '로그인'; });
  });
  $('out').addEventListener('click', function () {
    var a = acc();
    sessionStorage.removeItem(KEY);
    if (a) fetch(SB_URL + '/auth/v1/logout?scope=local', { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + a.access_token } }).catch(function () {});
    show();
  });
  show();
})();
