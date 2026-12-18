/* 스크롤텔링 공통 엔진 — 외부 라이브러리 없음
   · 챕터 스크립트는 Scrolly.register('<data-chapter 값>', render) 로 등록한다.
   · render(p) 는 그 챕터의 스크롤 진행도 p(0~1)를 받아 화면을 그린다. 시간(타이머) 대신 p 만 쓴다.
     그래서 위로 스크롤하면 그대로 거꾸로 돌아간다.
   · 주소에 ?ch=ch02&p=0.5 를 붙이면 그 챕터의 진행도 50% 위치로 바로 간다(리허설용).
   · ?ch=ch02&shot=0.5 는 스크롤 없이 그 진행도로 고정해 그린다(헤드리스 캡처용). */
(function () {
  const chapters = [];   // { el, render, last }
  let ticking = false;

  function progressOf(el) {
    const r = el.getBoundingClientRect();
    const span = el.offsetHeight - window.innerHeight;
    if (span <= 0) return r.top <= 0 ? 1 : 0;
    return Math.min(1, Math.max(0, -r.top / span));
  }

  const Q = new URLSearchParams(location.search);
  const SHOT = Q.has('shot') ? Math.min(1, Math.max(0, parseFloat(Q.get('shot')) || 0)) : null;
  if (SHOT !== null) document.documentElement.classList.add('shot-mode');

  function update() {
    ticking = false;
    if (SHOT !== null) return;
    for (const c of chapters) {
      const p = progressOf(c.el);
      if (p !== c.last) { c.last = p; c.render(p); }
    }
  }
  function request() {
    if (SHOT !== null) { for (const c of chapters) if (c.el.classList.contains('shot-target')) c.render(SHOT); return; } if (!ticking) { ticking = true; requestAnimationFrame(update); } }

  function register(name, render) {
    const el = document.querySelector(`[data-chapter="${name}"]`);
    if (!el) return;
    chapters.push({ el, render, last: -1 });
    if (SHOT !== null) {
      if (el.id === (Q.get('ch') || 'ch02')) { el.classList.add('shot-target'); render(SHOT); }
      return;
    }
    render(progressOf(el));
  }

  // ?ch=<section id>&p=<0~1> 로 바로 이동
  function jumpFromQuery() {
    const q = new URLSearchParams(location.search);
    if (!q.has('p')) return;
    const el = document.getElementById(q.get('ch') || 'ch02');
    if (!el) return;
    const p = Math.min(1, Math.max(0, parseFloat(q.get('p')) || 0));
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, Math.round(top + p * (el.offsetHeight - window.innerHeight)));
    update();
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request);
  window.addEventListener('load', () => { jumpFromQuery(); request(); });

  window.Scrolly = { register, update: request };
})();
