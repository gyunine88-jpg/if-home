// 첫 화면 폰 안 예시: 앱 녹화 화면 위에 AI로 만든 사람 사진 9장(할머니부터 초등학생까지)이 차례로 나온다 (실제 인물 아님)
(function () {
  var box = document.getElementById('demo');
  if (!box) return;
  var scr = box.querySelector('.cam-demo'), feed = box.querySelector('.camfeed'), nav = box.querySelector('.demo-nav');

  var people = [
    { img: 1, who: '딸에게', n: 2, t: '01:12', q: '처음 너를 안았던 날, 무슨 생각이 들었는지 말해 주세요.' },
    { img: 6, who: '할머니에게', n: 1, t: '00:22', q: '할머니랑 제일 재미있었던 날을 이야기해 주세요.' },
    { img: 2, who: '아들에게', n: 3, t: '00:48', q: '아들에게 꼭 해 주고 싶은 말이 있나요?' },
    { img: 7, who: '아빠에게', n: 2, t: '00:39', q: '아빠한테 평소에 못 한 말이 있나요?' },
    { img: 3, who: '남편에게', n: 1, t: '02:05', q: '처음 만난 날을 기억하세요? 그날 이야기를 들려주세요.' },
    { img: 8, who: '엄마에게', n: 4, t: '01:03', q: '엄마에게 미안했던 일, 지금 말해 볼까요?' },
    { img: 4, who: '손주에게', n: 4, t: '00:31', q: '할아버지가 젊었을 때 이야기를 들려주세요.' },
    { img: 9, who: '부모님께', n: 3, t: '01:21', q: '집을 떠나 혼자 살아 보니 어떤 생각이 드나요?' },
    { img: 5, who: '엄마에게', n: 5, t: '01:37', q: '엄마에게 고맙다는 말, 해 보신 적 있나요?' }
  ];

  feed.innerHTML = people.map(function (p, i) { return '<img src="img/demo' + p.img + '.jpg" alt="" width="540" height="965"' + (i ? ' loading="lazy"' : '') + '>'; }).join('');
  var pics = feed.querySelectorAll('img');
  var who = scr.querySelector('.who'), label = scr.querySelector('.qlabel'), text = scr.querySelector('.qtext'),
    time = scr.querySelector('.time'), dots = scr.querySelector('.qdots');
  var btns = people.map(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', (i + 1) + '번째 예시 (' + p.who + ')');
    b.addEventListener('click', function () { show(i); pause(); });
    nav.appendChild(b);
    return b;
  });

  var cur = 0, timer = null;
  function show(i) {
    var p = people[i];
    cur = i;
    for (var j = 0; j < pics.length; j++) pics[j].style.opacity = j === i ? 1 : 0;
    who.textContent = p.who;
    label.textContent = '질문 ' + p.n;
    text.textContent = p.q;
    time.textContent = p.t;
    var d = '';
    for (var m = 1; m <= 5; m++) d += '<i class="' + (m < p.n ? 'done' : m === p.n ? 'cur' : '') + '"></i>';
    dots.innerHTML = d;
    btns.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
  }
  var resume = null, auto = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function play() {
    clearInterval(timer);
    timer = setInterval(function () {
      scr.classList.add('swap');
      setTimeout(function () { show((cur + 1) % people.length); scr.classList.remove('swap'); }, 400);
    }, 4500);
  }
  // 점을 누르면 그 화면을 10초 보여 준 뒤 다시 자동으로 넘어가요
  function pause() { clearInterval(timer); clearTimeout(resume); if (auto) resume = setTimeout(play, 10000); }

  show(0);
  if (auto) play();
})();

// 첫 화면 가입 상자: ⋯ 펼치기, SNS는 정식 출시 때 연결
(() => {
  const card = document.getElementById('join');
  if (!card) return;
  const more = card.querySelector('.snsmore'), box = document.getElementById('sns-more'), note = card.querySelector('.joinnote');
  more.addEventListener('click', () => {
    const open = box.hidden;
    box.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    more.lastElementChild.textContent = open ? '접기' : '더보기';
  });
  card.querySelectorAll('.snschip:not(.snsmore)').forEach((b) => b.addEventListener('click', () => {
    note.hidden = false;
    note.textContent = `${b.dataset.sns} 가입은 정식 출시 때 열려요. 지금은 앱을 받은 뒤 이메일로 가입해 주세요.`;
  }));
})();
