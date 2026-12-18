/* 01 · 인사 — 스크롤 진행도 p 로만 그린다
   0.12~0.32 첫 줄 떠오름 · 0.38~0.58 둘째 줄 · 0.78~0.95 두 줄이 물러나고 러니가 달리기 시작(→ 2장 첫 화면과 이어짐) */
(function () {
  const frame = document.getElementById('hi');
  if (!frame) return;
  const { smooth, lerp } = Scene;
  const S = Scene.mount(frame);
  S.palette(352);                                   // 12월 18일 겨울색 (2장 시작과 같게)
  const l1 = document.getElementById('hiL1'), l2 = document.getElementById('hiL2'), hint = document.getElementById('hiHint');

  function rise(el, t, out) {
    el.style.opacity = (t * (1 - out)).toFixed(3);
    el.style.transform = `translateY(${((1 - t) * 2.5 - out * 1.5).toFixed(3)}cqw)`;
  }
  Scrolly.register('ch01_hello', (p) => {
    const go = smooth(0.8, 1, p);                   // 끝에서 달리기 시작
    S.scroll(-0.15 * (1 - go));
    S.particles(lerp(-0.7, 0, p), 0, 'snow');       // 눈은 스크롤만큼 내림, 끝값이 2장 시작값과 같음
    S.runner.pose(go * Math.PI * 2, smooth(0.8, 0.9, p), 6 * smooth(0.8, 0.9, p));
    const out = smooth(0.78, 0.95, p);
    rise(l1, smooth(0.12, 0.32, p), out);
    rise(l2, smooth(0.38, 0.58, p), out);
    hint.style.opacity = (1 - smooth(0, 0.06, p)).toFixed(2);
  });
})();
