(function () {
  var q = document.getElementById('q'), count = document.getElementById('count');
  var none = document.getElementById('none'), browse = document.getElementById('browse');
  var faqs = [].slice.call(document.querySelectorAll('details.faq'));
  var cats = [].slice.call(document.querySelectorAll('section.cat'));

  function run() {
    var t = q.value.trim().toLowerCase(), shown = 0;
    faqs.forEach(function (d) {
      var hit = !t || d.textContent.toLowerCase().indexOf(t) > -1;
      d.hidden = !hit;
      d.open = !!t && hit;
      if (hit) shown++;
    });
    cats.forEach(function (s) { s.hidden = !s.querySelector('details.faq:not([hidden])'); });
    browse.hidden = !!t;
    none.hidden = !t || shown > 0;
    count.textContent = t ? (shown ? '질문 ' + shown + '개를 찾았어요.' : '') : '';
  }
  q.addEventListener('input', run);

  // 많이 찾는 질문 링크로 오면 해당 답을 펼친다.
  function openHash() {
    var d = document.getElementById(location.hash.slice(1));
    if (d && d.matches('details.faq')) d.open = true;
  }
  window.addEventListener('hashchange', openHash);
  openHash();
})();
