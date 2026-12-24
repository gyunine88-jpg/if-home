// 전달 체험: 받는 분이 되어 문자 → 앞 10초 → 확인 → 전체 편지를 눌러 보고 의견을 남긴다.
// 홈페이지(home)와 앱(app)이 같은 코드를 쓴다. 실제 문자·전화는 보내지 않고, 체험에 넣은 숫자도 보내지 않는다.
(function () {
  var SB_URL = 'https://icfwhhukywaewpywjgdg.supabase.co';
  var SB_KEY = 'sb_publishable_u06ziCIVEnmPZRECKcGnBA_o6mfNaGl'; // 공개용 키. 이 표에는 넣기만 되고 읽기는 안 된다
  var PW = '1234';
  var LETTERS = {
    mom: { pick: '엄마가 딸에게', file: 'letter-demo', to: '딸 지영 씨의', sms: '김순자 님이 지영 님께', who: '엄마', name: '박지영', caps: [[.5, 3.5, '밤마다 부르던 건, 기억나.'], [5.1, 7.95, '대답을 해 줘야… 잤어, 네가.'], [8.6, 10.05, '언젠가는…'], [10.05, 11.35, '언젠가는… 네가 불러도,'], [11.5, 13.6, '엄마가 대답을 못 하잖아.'], [13.85, 16.7, '그래서… 지금 해 두려고.'], [17.3, 18.7, '응, 있어.'], [19.8, 21.5, '…얼른 자.']] },
    grandpa: { pick: '할아버지가 할머니에게', file: 'letter-50', to: '할머니 순자 씨의', sms: '남편분이 순자 님께', who: '할아버지', name: '김순자', caps: [[.85, 1.75, '장날에…'], [2.75, 4.7, '내가 그 사람 발을 밟았어.'], [5.2, 6.65, '새 고무신이었는데.'], [7.1, 9.5, '미안해서… 몇 번 찾아갔지.'], [10.3, 11.7, '그러다 오십 년이야.'], [12.7, 13.5, '여보.'], [13.8, 15, '고마워.'], [15.25, 17.9, '이 말을… 오십 년이나 미뤘네.']] }
  };
  var REACT = [['good', '이렇게 전해지면 좋겠어요'], ['unsure', '아직 잘 모르겠어요'], ['bad', '저는 안 쓸 것 같아요']];
  var WORRY = [['mistake', '나는 괜찮은데 잘못 보내질까 봐'], ['scam', '문자가 사기처럼 보일까 봐'], ['password', '받는 분이 비밀번호를 모를까 봐'], ['stranger', '다른 사람이 볼까 봐'], ['shock', '받는 분이 많이 놀랄까 봐'], ['none', '걱정되는 점은 없어요']];
  var LEN = ['시작', '문자', '앞 10초', '확인', '전체 편지'];

  window.IFTry = function (box, place, base) {
    var video = null, L = LETTERS.mom;
    function dots(n) { return '<p class="ift-dots" aria-label="' + LEN.length + '단계 중 ' + (n + 1) + '단계, ' + LEN[n] + '">' + LEN.map(function (t, i) { return '<i' + (i <= n ? ' class="on"' : '') + '></i>'; }).join('') + '<span aria-hidden="true">' + LEN[n] + '</span></p>'; }
    function show(html, first) {
      if (video) { video.pause(); video = null; }
      box.className = 'ift';
      box.innerHTML = html;
      if (first) return;
      var t = box.querySelector('.ift-t'); t.tabIndex = -1; t.focus({ preventScroll: true });
      box.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    }
    function on(sel, fn) { box.querySelector(sel).addEventListener('click', fn); }

    function intro(first) {
      show(dots(0) + '<p class="ift-tag">준비 중인 기능 · 체험</p><h3 class="ift-t">내 편지, 이렇게 전해져요</h3>'
        + '<ol class="ift-line"><li><b>정기적으로 안부를 여쭤요</b><span>1개월, 2개월, 3개월 중에 고르실 수 있게 할게요. 7일 안에 답이 없으면 한 번 놓친 것으로 세요.</span></li>'
        + '<li><b>세 번 이어서 놓치면 본인에게 먼저 알려요</b><span>편지가 전해지기 3일 전이에요. 버튼 하나로 취소할 수 있어요.</span></li>'
        + '<li><b>받는 분께 문자가 가요</b><span>앞부분 10초를 먼저 보고, 확인을 마치면 끝까지 볼 수 있어요.</span></li></ol><p class="ift-help">안부 확인과 전하기는 연 구독 기능으로 준비하고 있어요.</p>'
        + '<p class="ift-pick">받는 분이 되어 보세요. 어떤 편지를 열어 볼까요?</p><button type="button" class="ift-btn" data-l="mom">' + LETTERS.mom.pick + '</button><button type="button" class="ift-btn" data-l="grandpa">' + LETTERS.grandpa.pick + '</button><button type="button" class="ift-link" data-fb>의견만 남기기</button>'
        + '<p class="ift-note">1분쯤 걸려요. 실제 문자나 전화는 가지 않아요.</p>', first);
      ['mom', 'grandpa'].forEach(function (k) { on('[data-l="' + k + '"]', function () { L = LETTERS[k]; sms(); }); });
      on('[data-fb]', feedback);
    }
    function sms() {
      show(dots(1) + '<h3 class="ift-t">' + L.to + ' 휴대폰에<br>문자가 한 통 왔어요</h3>'
        + '<div class="ift-phone"><p class="ift-from">IF 이프</p><div class="ift-sms"><p>' + L.sms + ' 남긴 영상편지가 있어요.</p><p>앞부분 10초를 먼저 보실 수 있어요.</p><button type="button" class="ift-open" data-go>편지 열어 보기</button></div><p class="ift-time">오늘 오후 7:20</p></div>'
        + '<p class="ift-note">이름과 영상은 예시예요. 영상은 AI로 만들었어요.</p>');
      on('[data-go]', preview);
    }
    // full=false: 앞 10초만 담긴 파일(뒤는 들어 있지 않다). full=true: 전체 파일
    function player(full, done) {
      var wrap = box.querySelector('.ift-video'), cap = box.querySelector('.ift-cap'), left = box.querySelector('.ift-left'), err = box.querySelector('.ift-err'), play = box.querySelector('.ift-play');
      var v = video = document.createElement('video');
      v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.poster = base + L.file + '.jpg';
      v.src = base + L.file + (full ? '.mp4' : '-10s.mp4'); v.controls = full;
      v.setAttribute('aria-label', full ? '예시 영상편지 전체' : '예시 영상편지 앞부분 10초');
      v.addEventListener('timeupdate', function () {
        var t = v.currentTime, c = L.caps.filter(function (x) { return t >= x[0] && t < x[1]; })[0];
        cap.textContent = c ? c[2] : '';
        if (left) left.textContent = Math.max(0, Math.ceil(10 - t)) + '초';
      });
      v.addEventListener('playing', function () { play.hidden = true; err.hidden = true; });
      v.addEventListener('ended', function () { cap.textContent = ''; done(); });
      v.addEventListener('error', function () { play.hidden = true; err.hidden = false; });
      wrap.insertBefore(v, wrap.firstChild);
      function start() { var p = v.play(); if (p) p.catch(function () { if (!v.error) play.hidden = false; }); }
      play.addEventListener('click', start);
      on('[data-retry]', function () { err.hidden = true; v.load(); start(); });
      start();
    }
    var VID = '<div class="ift-video"><p class="ift-cap" aria-hidden="true"></p><button type="button" class="ift-play" hidden aria-label="영상 재생">▶</button><p class="ift-err" role="alert" hidden>영상을 불러오지 못했어요. 인터넷 연결을 확인해 주세요. <button type="button" class="ift-link" data-retry>다시 불러오기</button></p>';
    function preview() {
      show(dots(2) + '<h3 class="ift-t">앞부분 10초예요</h3>' + VID + '<span class="ift-left" aria-hidden="true">10초</span><div class="ift-lock" hidden><b>여기까지가 앞부분이에요</b><span>' + L.who + '의 이야기가 더 남아 있어요.</span></div></div>'
        + '<button type="button" class="ift-btn" data-go>이어서 보기</button>');
      on('[data-go]', check);
      player(false, function () { box.querySelector('.ift-lock').hidden = false; });
    }
    function check() {
      show(dots(3) + '<h3 class="ift-t">받는 분이 맞는지 확인해요</h3><form class="ift-form" novalidate>'
        + '<div class="ift-done"><b>휴대폰 확인</b><span>' + L.name + ' · 문자 인증번호 확인 (체험에서는 건너뛰어요)</span></div>'
        + '<label for="ift-pw">비밀번호 네 자리</label><p class="ift-help" id="ift-pwh">' + L.who + ' 전화번호 뒤 네 자리예요. 체험에서는 <b>1234</b>를 넣어 주세요.</p>'
        + '<input id="ift-pw" type="text" inputmode="numeric" maxlength="4" autocomplete="off" aria-describedby="ift-pwh ift-pwe"><p class="ift-bad" id="ift-pwe" role="alert"></p>'
        + '<button type="submit" class="ift-btn">편지 끝까지 보기</button></form><p class="ift-note">체험에 넣은 숫자는 어디에도 보내거나 저장하지 않아요.</p>');
      var i = box.querySelector('#ift-pw');
      box.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault();
        if (i.value.trim() === PW) return full();
        box.querySelector('#ift-pwe').textContent = '비밀번호가 달라요. 체험 비밀번호는 1234예요.'; i.setAttribute('aria-invalid', 'true'); i.focus();
      });
    }
    function full() {
      show(dots(4) + '<h3 class="ift-t">' + L.who + '의 편지가 열렸어요</h3>' + VID + '</div><button type="button" class="ift-btn" data-go>보신 소감 남기기</button>');
      on('[data-go]', feedback);
      player(true, function () { box.querySelector('.ift-t').textContent = '편지를 끝까지 보셨어요'; });
    }
    function feedback() {
      function opt(type, name, o) { return '<label class="ift-opt"><input type="' + type + '" name="' + name + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>'; }
      show('<h3 class="ift-t">이렇게 전해진다면 어떠세요?</h3><form class="ift-form" novalidate><fieldset><legend class="ift-sr">전달 방법에 대한 생각</legend>' + REACT.map(opt.bind(null, 'radio', 'r')).join('') + '</fieldset>'
        + '<fieldset><legend>걱정되는 점이 있나요? <small>여러 개 골라도 돼요</small></legend>' + WORRY.map(opt.bind(null, 'checkbox', 'w')).join('') + '</fieldset>'
        + '<label for="ift-c">하고 싶은 말 <small>안 쓰셔도 돼요</small></label><textarea id="ift-c" rows="3" maxlength="500"></textarea>'
        + '<p class="ift-help">이름이나 전화번호는 적지 말아 주세요. 의견은 전달 기능을 만드는 데만 쓰고, 1년 뒤에 지워요.' + (place === 'home' ? ' <a href="privacy.html">개인정보처리방침</a>' : '') + '</p>'
        + '<p class="ift-bad" role="alert"></p><button type="submit" class="ift-btn">의견 보내기</button></form>');
      var f = box.querySelector('form'), bad = box.querySelector('.ift-bad'), btn = box.querySelector('.ift-btn');
      f.addEventListener('change', function (e) {
        bad.textContent = ''; // '없어요'와 다른 걱정은 함께 고를 수 없다
        if (e.target.name !== 'w' || !e.target.checked) return;
        [].forEach.call(f.elements.w, function (x) { if ((x.value === 'none') !== (e.target.value === 'none')) x.checked = false; });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var r = f.elements.r.value;
        if (!r) { bad.textContent = '맨 위 세 가지 중 하나를 골라 주세요.'; f.elements.r[0].focus(); return; }
        bad.textContent = ''; btn.disabled = true; btn.textContent = '보내는 중이에요…';
        fetch(SB_URL + '/rest/v1/delivery_feedback', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
          body: JSON.stringify({ place: place, reaction: r, worries: [].filter.call(f.elements.w, function (x) { return x.checked; }).map(function (x) { return x.value; }), comment: f.querySelector('textarea').value.trim() }) })
          .then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); thanks(); })
          .catch(function () { btn.disabled = false; btn.textContent = '다시 보내기'; bad.textContent = '의견을 보내지 못했어요. 적으신 내용은 그대로 있으니 잠시 뒤에 다시 눌러 주세요.'; });
      });
    }
    function thanks() {
      show('<h3 class="ift-t">고맙습니다. 잘 받았어요.</h3><p class="ift-p">보내 주신 의견을 보고 전달 방법을 다듬을게요.</p><button type="button" class="ift-link" data-go>처음부터 다시 보기</button>');
      on('[data-go]', function () { intro(); });
    }
    intro(true);
    return { destroy: function () { if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; } } };
  };
})();
