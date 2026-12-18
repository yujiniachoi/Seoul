/* 03(화면 번호, 섹션 id 는 ch04) · 어떤 데이터를 어떤 목적으로 썼나 — 스크롤 진행도 p 로만 그린다
   구간: 0~0.06 머리 · ① 0.06~0.32 · ② 0.32~0.58 · ③ 0.58~0.84 · 정리 0.84~1
   한 구간 안에서 카드가 하나씩 떠오르고, 다음 구간으로 넘어가면 왼쪽 목록에서 앞 카테고리가 작게 접힌다.

   ── 카드 내용 = DATA ──
   숫자·출처는 사용자 지시(2026-12-17 20:59)대로만 쓴다. 근거는 README '03 데이터 카드 근거'. */
(function () {
  const ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 22s7-7.2 7-12.2A7 7 0 0 0 5 9.8C5 14.8 12 22 12 22z"/><circle cx="12" cy="9.8" r="2.6"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="7.5" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17.2" cy="8.6" r="2.4"/><path d="M16.4 13.6c2.6.2 4.6 2.3 4.6 5.4"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 9.5h17M8 3v4M16 3v4"/><path d="M8 13.5h2.5v2.5H8z" fill="currentColor"/></svg>',
  };

  // 출처 배지: kind 'tab' = Tableau 해커톤 제공(금색 채움), 'ext' = 외부 공개 자료(청록 테두리)
  const TAB = 'Tableau 해커톤 제공';
  const DATA = [
    { key: 'map', num: '①', name: '지도', icon: 'pin', color: 'var(--teal)',
      role: '<b>어디에</b> — 큰 틀과 정밀 좌표',
      cards: [
        { name: '행정동 경계', fig: '426<small>개 동</small>',
          src: [['tab', TAB, '「03 전국 행정동 경계」 · 서울 426개 동']],
          use: '서울을 행정구역 단위로 크게 나눠 보는 <b>거시적인 틀</b>' },
        { name: '서울 250m 격자 경계', fig: '10,125<small>칸</small>',
          src: [['ext', '서울 열린데이터광장', '서울시 생활인구 「서울 격자 파일 250m」']],
          use: '실제 행사 장소를 250m 칸에 꽂아 <b>구체적인 좌표로 짚어 내는 정밀 지도</b>' },
      ] },
    { key: 'pop', num: '②', name: '인구 정보', icon: 'person', color: 'var(--gold)',
      role: '<b>얼마나</b> — 언제, 몇 명이 있었나',
      cards: [
        { name: '행정동 유동인구', fig: '행정동 × 하루', figText: true,
          period: '2023-01 ~ 2026-09 · 1시간 자료 → 하루 평균',
          src: [['tab', TAB, '「02 유동인구 수치」 · 서울시 생활인구']],
          use: '행정구역별로 사람이 얼마나 오갔는지 <b>거시적으로 파악</b>' },
        { name: '250m 격자 생활인구', fig: '250m 칸 × 하루', figText: true,
          period: '2026-01 ~ 2026-11 · 1시간 자료 → 하루 평균',
          src: [['ext', '서울 열린데이터광장', 'OA-22784']],
          use: '사람들이 <b>실제로 어디로 향했는지</b> 칸 단위로 확인',
          note: '* 10·11월은 격자를 동으로 합산해 행정동 자료에 이어 붙임' },
      ] },
    { key: 'evt', num: '③', name: '이벤트 매핑', icon: 'cal', color: 'var(--orange)',
      role: '<b>왜</b> — 그날 그곳에 무슨 일이 있었나',
      cards: [
        { name: '서울시 문화행사 + SNS 트렌드', wide: true,
          src: [['ext', '서울 열린데이터광장', '「서울시 문화행사 정보」'], ['ext', 'SNS·웹 크롤링', '']],
          tags: ['불꽃축제', '벚꽃축제', '빛초롱', '크리스마스마켓', '연말 팝업스토어', '디저트 맛집'] },
      ] },
  ];
  const SUM = [
    { num: '①', name: '지도', icon: 'pin', color: 'var(--teal)', line: '행정동 <b>426</b> · 250m 칸 <b>10,125</b>' },
    { num: '②', name: '인구', icon: 'person', color: 'var(--gold)', line: '행정동 × 시간 <b>2023-01 ~ 2026-09</b><br>250m 칸 <b>2026-01 ~ 2026-11</b>' },
    { num: '③', name: '행사', icon: 'cal', color: 'var(--orange)', line: '서울시 문화행사 + SNS 트렌드' },
  ];
  const SUM_LINE = '<em class="k1">지도</em> 위에 <em class="k2">인구</em>를 얹고 <em class="k3">행사</em>를 꽂는다';

  const PH = { head: 0.06, seg: 0.26, sum: 0.84 };

  /* ── 그리기 ── */
  const frame = document.getElementById('dt');
  if (!frame) return;
  const { smooth } = Scene;
  const rail = document.getElementById('dtRail'), stage = document.getElementById('dtStage'), sum = document.getElementById('dtSum');

  const cats = DATA.map((c) => {
    const el = document.createElement('div'); el.className = 'dt-cat'; el.style.setProperty('--c', c.color);
    el.innerHTML = `<div class="dt-cat-row">${ICON[c.icon]}<span class="dt-cat-num">${c.num}</span><span class="dt-cat-name">${c.name}</span><span class="dt-cat-done">✓</span></div><div class="dt-cat-role">${c.role}</div>`;
    rail.appendChild(el); return el;
  });

  const badge = ([kind, label, detail]) =>
    `<span class="dt-src"><span class="dt-badge dt-badge-${kind}">${label}</span>${detail ? `<span class="dt-src-d">${detail}</span>` : ''}</span>`;
  function cardHTML(d, tag) {
    return `<div class="dt-card-tag">${tag}</div><div class="dt-card-name">${d.name}</div>
      ${d.fig ? `<div class="dt-card-fig${d.figText ? ' dt-fig-text' : ''}">${d.fig}</div>` : ''}
      ${d.tags ? `<div class="dt-tags">${d.tags.map((t) => `<span>${t}</span>`).join('')}</div>` : ''}
      ${d.use ? `<div class="dt-use">${d.use}</div>` : ''}
      <dl class="dt-dl">${d.period ? `<dt>기간</dt><dd>${d.period}</dd>` : ''}<dt>출처</dt><dd>${d.src.map(badge).join('')}</dd></dl>
      ${d.note ? `<div class="dt-note">${d.note}</div>` : ''}`;
  }
  const groups = DATA.map((c, gi) => {
    const g = document.createElement('div'); g.className = `dt-group dt-g${gi + 1}`; stage.appendChild(g);
    const items = c.cards.map((d, i) => {
      const el = document.createElement('div'); el.className = 'dt-card' + (d.wide ? ' dt-wide' : ''); el.style.setProperty('--c', c.color);
      el.innerHTML = cardHTML(d, c.cards.length > 1 ? `${c.num}-${i + 1}` : c.num); g.appendChild(el); return el;
    });
    return { g, items };
  });

  // 정리 화면
  sum.innerHTML = `<div class="dt-sum-cols">${SUM.map((s) => `<div class="dt-sum-col" style="--c:${s.color}">${ICON[s.icon]}<h3><span>${s.num}</span>${s.name}</h3><p>${s.line}</p></div>`).join('')}</div>
    <div class="dt-sum-art">${sumArt()}</div><div class="dt-sum-line">${SUM_LINE}</div>`;
  const sumCols = [...sum.querySelectorAll('.dt-sum-col')];
  const sumLine = sum.querySelector('.dt-sum-line');
  const artMap = sum.querySelector('.art-map'), artHeat = [...sum.querySelectorAll('.art-heat rect')], artPins = [...sum.querySelectorAll('.art-pin')];

  // 지도(격자) → 인구(칸 색) → 행사(핀) 세 겹을 겹쳐 그린 작은 그림
  function sumArt() {
    const W = 600, H = 170, cs = 25, cols = W / cs, rows = 6, top = 10;
    let grid = '';
    for (let i = 0; i <= cols; i++) grid += `<line x1="${i * cs}" y1="${top}" x2="${i * cs}" y2="${top + rows * cs}"/>`;
    for (let j = 0; j <= rows; j++) grid += `<line x1="0" y1="${top + j * cs}" x2="${W}" y2="${top + j * cs}"/>`;
    const r = Scene.rng(11); let heat = '';
    const hot = [[5, 2], [6, 2], [5, 3], [6, 3], [7, 3], [15, 1], [16, 1], [16, 2], [10, 4], [11, 4], [20, 3], [21, 3], [21, 2]];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const isHot = hot.some((h) => h[0] === i && h[1] === j);
      const o = isHot ? 0.85 : r() * 0.22;
      heat += `<rect x="${i * cs + 1}" y="${top + j * cs + 1}" width="${cs - 2}" height="${cs - 2}" fill="#F2C14E" data-o="${o.toFixed(2)}" opacity="0"/>`;
    }
    const pin = (x, y) => `<g class="art-pin" data-y="${y}" opacity="0"><path d="M${x} ${y}c0 0 -9 -10 -9 -16a9 9 0 0 1 18 0c0 6 -9 16 -9 16z" fill="#F08A3C"/><circle cx="${x}" cy="${y - 16}" r="3.2" fill="#0B1228"/></g>`;
    return `<svg viewBox="0 -30 600 220"><g class="art-map" stroke="#3FC1B0" stroke-width="1" opacity="0">${grid}</g><g class="art-heat">${heat}</g>
      ${pin(150, 72)}${pin(400, 47)}${pin(275, 122)}${pin(528, 97)}</svg>`;
  }

  // 러니: 구석에 작게
  const runner = Scene.makeRunner(document.getElementById('dtRunner'));

  Scrolly.register('ch04_data', (p) => {
    const segStart = (i) => PH.head + i * PH.seg;
    const inSum = smooth(PH.sum, PH.sum + 0.04, p);
    // 활성도: 자기 구간에 들어오면 1, 다음 구간으로 넘어가면 0
    DATA.forEach((c, i) => {
      const s0 = segStart(i), s1 = s0 + PH.seg;
      const a = (i === 0 ? smooth(0.02, s0 + 0.02, p) : smooth(s0 - 0.01, s0 + 0.02, p)) * (1 - smooth(s1 - 0.01, s1 + 0.02, p));
      cats[i].style.setProperty('--a', a.toFixed(3));
      cats[i].style.setProperty('--done', smooth(s1, s1 + 0.02, p).toFixed(2));
      const G = groups[i];
      G.g.style.setProperty('--a', a.toFixed(3));
      const n = G.items.length, span = PH.seg * 0.6 / n;
      G.items.forEach((el, k) => el.style.setProperty('--r', smooth(s0 + 0.01 + k * span, s0 + 0.01 + (k + 1) * span, p).toFixed(3)));
    });
    rail.style.opacity = (smooth(0, 0.04, p) * (1 - inSum)).toFixed(3);
    sum.style.setProperty('--a', inSum.toFixed(3));
    sumCols.forEach((el, i) => el.style.setProperty('--r', smooth(PH.sum + 0.01 + i * 0.025, PH.sum + 0.035 + i * 0.025, p).toFixed(3)));
    const m = smooth(0.88, 0.91, p), h = smooth(0.905, 0.935, p);
    artMap.setAttribute('opacity', (m * 0.45).toFixed(3));
    artHeat.forEach((el) => el.setAttribute('opacity', (h * parseFloat(el.dataset.o)).toFixed(3)));
    artPins.forEach((el, i) => { const t = smooth(0.93 + i * 0.006, 0.95 + i * 0.006, p);
      el.setAttribute('opacity', t.toFixed(3)); el.setAttribute('transform', `translate(0 ${(-(1 - t) * 30).toFixed(1)})`); });
    sumLine.style.opacity = smooth(0.95, 0.98, p).toFixed(3);
    runner.pose(0, 0, 0);
  });
})();
