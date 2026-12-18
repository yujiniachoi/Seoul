/* 브리지(장 번호 없음) — 대시보드 1의 한계. 스크롤 진행도 p 로만 그린다(거꾸로 올리면 사라짐)
   0.06~0.16 머리 · 0.20~0.32 1줄 · 0.30~0.40 보조(강남구 · 송파구) · 0.50~0.62 2줄 · 이후 머묾 → 05 METHOD */
(function () {
  const frame = document.getElementById('lim');
  if (!frame) return;
  const { smooth } = Scene;
  const ITEMS = [['limHead', 0.06, 0.16], ['limL1', 0.20, 0.32], ['limSub', 0.30, 0.40], ['limL2', 0.50, 0.62]]
    .map(([id, a, b]) => ({ el: document.getElementById(id), a, b }));
  Scrolly.register('lim0', (p) => {
    ITEMS.forEach(({ el, a, b }) => {
      const t = smooth(a, b, p);
      el.style.opacity = t.toFixed(3);
      el.style.transform = `translateX(${((1 - t) * -1.2).toFixed(2)}cqw)`;
    });
  });
})();
