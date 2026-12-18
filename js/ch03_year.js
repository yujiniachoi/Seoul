/* 03 · 올 한해는 어땠을까요?? — 2장 도착(2026.01.01) 화면에서 이어짐
   0.05~0.25 질문 · 0.30~0.62 로고 세 줄이 차례로(테이프 지직이 잦아들며 자리 잡음) · 러니는 아래에서 지켜봄 */
(function () {
  const frame = document.getElementById('yr');
  if (!frame) return;
  const { smooth, hash } = Scene;
  const S = Scene.mount(frame);
  S.palette(1);                                     // 1월 1일 겨울색
  S.scroll(-29);                                    // 2장 끝 배경 위치와 같게
  const veil = document.createElement('div'); veil.className = 'yr-veil'; S.box.after(veil);
  const q = document.getElementById('yrQ');
  const parts = [...document.querySelectorAll('#yrLogo > span')];
  const logo = document.getElementById('yrLogo');

  Scrolly.register('ch03_year', (p) => {
    S.particles(-24.4 + p * 0.9, -29, 'snow');      // 2장 끝에 이어 눈이 천천히 내림
    S.runner.pose(0, 0, 0);
    veil.style.opacity = smooth(0.02, 0.3, p).toFixed(3);
    const tq = smooth(0.05, 0.25, p);
    q.style.opacity = tq.toFixed(3);
    q.style.transform = `translateY(${((1 - tq) * 2.5).toFixed(2)}cqw)`;
    const spans = [[0.30, 0.42], [0.36, 0.54], [0.48, 0.62]];
    parts.forEach((el, i) => {
      const t = smooth(spans[i][0], spans[i][1], p);
      const jit = t > 0 && t < 1 ? (hash(Math.floor(p * 300), i) - 0.5) * 1.2 * (1 - t) : 0;
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translateX(${jit.toFixed(2)}cqw) scale(${(1.12 - 0.12 * t).toFixed(3)})`;
    });
    const main = smooth(0.36, 0.54, p);
    logo.style.setProperty('--yr-rgb', ((1 - main) * 0.8).toFixed(3) + 'cqw');
  });
})();
