/* 04 · METHOD (섹션 id ch05) — '붐볐다'의 기준. 스크롤 진행도 p 로만 그린다
   연출 원칙(사용자 2026-12-17 21:16): 스크롤 한 칸 = 정보 하나. 앞 단계는 접히거나 사라지고, 위로 올리면 되감긴다.
   박자(beat) 19개: 0 제목 · 1~5 평소값 · 6~8 얼마나 늘었나 · 9~11 급증 기준 · 12~14 붐빈 곳 · 15~17 예시 · 18 다음 장 연결
   HTML 의 data-beat = 그 줄이 나오는 박자, 패널의 data-from/to = 그 단계가 보이는 박자.
   숫자 대조(2026-12-17): 2026-09-05 여의동 평소 67,501.3 → 130,949.9, 1.94배, +63,448.6, 대형 급증
   = 실행/합본_1_11월/출력/dong_day.csv (정유경 원본 dong_day.csv 와 같음). 기준표 = README_태블로팀.md */
(function () {
  const frame = document.getElementById('mt');
  if (!frame) return;
  const { smooth, clamp } = Scene;
  const NB = 19;                                                // 박자 수
  const IN = 0.35;                                              // 박자 안에서 등장에 쓰는 비율
  const C = { gold: '#F2C14E', teal: '#3FC1B0', orange: '#F08A3C', line: 'rgba(140,151,184,.35)', ink: '#0B1228', paper: '#F4F7FF', mute: '#8C97B8' };

  /* ── 그림 1: 달력(앞뒤 4주 같은 요일 8칸) + 8개 값의 중앙값 기준선 ── */
  function fig1() {
    const cs = 38, gx = 20, gy = 30, cols = 9, rows = 7, day = 5;
    let s = `<svg viewBox="0 0 400 500">`;
    s += `<text x="${gx}" y="18" fill="${C.mute}" font-size="13">← 4주 전</text><text x="${gx + 4 * cs + cs / 2}" y="18" fill="${C.orange}" font-size="13" font-weight="800" text-anchor="middle">그날 ↓</text><text x="${gx + cols * cs}" y="18" fill="${C.mute}" font-size="13" text-anchor="end">4주 뒤 →</text>`;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      const x = gx + c * cs, y = gy + r * cs, today = c === 4 && r === day, same = r === day && c !== 4;
      s += `<rect x="${x + 2}" y="${y + 2}" width="${cs - 4}" height="${cs - 4}" fill="${today ? C.orange : 'rgba(140,151,184,.08)'}" stroke="${C.line}" ${same ? `class="m1-cell" data-i="${c < 4 ? c : c - 1}"` : ''}/>`;
    }
    const vals = [62, 66, 58, 64, 118, 61, 67, 60];             // 설명용 모양(실제 값 아님). 5번째 = 행사로 튄 날
    const sorted = [...vals].sort((a, b) => a - b), med = (sorted[3] + sorted[4]) / 2;
    const bx = gx, by = 470, bw = 36, bg = 7.5, k = 1.25;
    vals.forEach((v, i) => {
      s += `<rect class="m1-bar${i === 4 ? ' m1-out' : ''}" data-i="${i}" x="${bx + i * (bw + bg)}" y="${by - v * k}" width="${bw}" height="${v * k}" fill="rgba(63,193,176,${i === 4 ? '.35' : '.75'})" opacity="0"/>`;
    });
    s += `<line class="m1-med" x1="${bx - 6}" x2="${bx + 8 * (bw + bg)}" y1="${by - med * k}" y2="${by - med * k}" stroke="${C.gold}" stroke-width="3" opacity="0"/>`;
    s += `<text class="m1-med" x="${bx + 8 * (bw + bg)}" y="${by - med * k - 8}" fill="${C.gold}" font-size="14" font-weight="800" text-anchor="end" opacity="0">중앙값 = 평소값</text>`;
    s += `<line x1="${bx - 6}" x2="${bx + 8 * (bw + bg)}" y1="${by}" y2="${by}" stroke="${C.line}"/>`;
    return s + '</svg>';
  }

  /* ── 그림 2: 평소값 선 위로 그날 막대가 자람 → ÷ 배수 → − 증가분 (설명용 비율 1.5배) ── */
  const F2 = { base: 200, day: 300, y0: 450, x: 150, w: 120 };
  function fig2() {
    const yb = F2.y0 - F2.base;
    let s = `<svg viewBox="0 0 420 500">`;
    s += `<line x1="40" x2="400" y1="${yb}" y2="${yb}" stroke="${C.gold}" stroke-width="3"/><text x="40" y="${yb - 8}" fill="${C.gold}" font-size="15" font-weight="800">평소값</text>`;
    s += `<rect class="m2-bar" x="${F2.x}" y="${F2.y0}" width="${F2.w}" height="0" fill="rgba(240,138,60,.85)"/>`;
    s += `<text class="m2-barlbl" x="${F2.x + F2.w / 2}" y="${F2.y0 + 26}" fill="${C.mute}" font-size="15" text-anchor="middle" opacity="0">그날 인구</text>`;
    s += `<rect class="m2-diff" x="${F2.x}" y="${F2.y0 - F2.day}" width="${F2.w}" height="${F2.day - F2.base}" fill="none" stroke="${C.paper}" stroke-width="3" stroke-dasharray="7 5" opacity="0"/>`;
    s += `<text class="m2-diff" x="${F2.x + F2.w + 14}" y="${F2.y0 - (F2.day + F2.base) / 2 + 5}" fill="${C.paper}" font-size="16" font-weight="800" opacity="0">− → 증가인원</text>`;
    s += `<text class="m2-ratio" x="${F2.x + F2.w / 2}" y="${F2.y0 - F2.day - 14}" fill="${C.orange}" font-size="20" font-weight="900" text-anchor="middle" opacity="0">÷ → 급증배수</text>`;
    s += `<line x1="40" x2="400" y1="${F2.y0}" y2="${F2.y0}" stroke="${C.line}"/>`;
    return s + '</svg>';
  }

  /* ── 그림 4: 급증 격자 켜짐 → 묶임 → 행사 핀 + 1km ── */
  function fig4() {
    const cs = 42, cols = 10, rows = 8;
    const hot = [[3, 3], [4, 3], [4, 2], [5, 3], [3, 4], [4, 4], [5, 4], [6, 4]];
    let s = `<svg viewBox="0 0 ${cols * cs} ${rows * cs + 30}">`;
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++)
      s += `<rect x="${c * cs + 1}" y="${r * cs + 1}" width="${cs - 2}" height="${cs - 2}" fill="rgba(140,151,184,.07)" stroke="rgba(63,193,176,.25)"/>`;
    hot.forEach(([c, r], i) => { s += `<rect class="m4-hot" data-i="${i}" x="${c * cs + 1}" y="${r * cs + 1}" width="${cs - 2}" height="${cs - 2}" fill="${C.gold}" opacity="0"/>`; });
    const path = `M${3 * cs} ${3 * cs} H${4 * cs} V${2 * cs} H${5 * cs} V${3 * cs} H${6 * cs} V${4 * cs} H${7 * cs} V${5 * cs} H${3 * cs} Z`;
    s += `<path class="m4-group" d="${path}" fill="none" stroke="${C.paper}" stroke-width="3" stroke-dasharray="8 5" opacity="0"/>`;
    s += `<text class="m4-group" x="${3 * cs}" y="${5 * cs + 22}" fill="${C.paper}" font-size="15" font-weight="800" opacity="0">붐빈 곳</text>`;
    const px = 6.5 * cs, py = 5.6 * cs;
    s += `<circle class="m4-ring" cx="${px}" cy="${py}" r="${2.4 * cs}" fill="rgba(240,138,60,.06)" stroke="${C.orange}" stroke-dasharray="4 4" opacity="0"/>`;
    s += `<g class="m4-pin" opacity="0"><path d="M${px} ${py}c0 0 -13 -14 -13 -23a13 13 0 0 1 26 0c0 9 -13 23 -13 23z" fill="${C.orange}"/><circle cx="${px}" cy="${py - 23}" r="4.5" fill="${C.ink}"/>
      <text x="${px}" y="${py + 20}" fill="${C.orange}" font-size="15" font-weight="800" text-anchor="middle">행사</text></g>`;
    s += `<text class="m4-ring" x="${px + 2.4 * cs + 6}" y="${py + 5}" fill="${C.orange}" font-size="15" font-weight="800" opacity="0">1km</text>`;
    return s + '</svg>';
  }

  /* ── 그림 5: 평소값 막대 → 그날 막대가 기준선을 뚫고 올라감 (실제 값 비율) ── */
  const BASE = 67501, DAY = 130950, MAX = 140000, H5 = 420, Y0 = 460;
  function fig5() {
    const k = H5 / MAX, yb = Y0 - BASE * k;
    let s = `<svg viewBox="0 0 400 500">`;
    s += `<rect class="m5-base" x="70" y="${yb}" width="100" height="${BASE * k}" fill="rgba(242,193,78,.35)" stroke="${C.gold}" opacity="0"/>`;
    s += `<text x="120" y="${Y0 + 26}" fill="${C.mute}" font-size="15" text-anchor="middle">평소</text>`;
    s += `<rect class="m5-bar" x="230" y="${Y0}" width="100" height="0" fill="${C.orange}"/>`;
    s += `<text x="280" y="${Y0 + 26}" fill="${C.mute}" font-size="15" text-anchor="middle">그날</text>`;
    s += `<line class="m5-base" x1="40" x2="370" y1="${yb}" y2="${yb}" stroke="${C.gold}" stroke-width="3" opacity="0"/>`;
    s += `<text class="m5-base" x="40" y="${yb - 8}" fill="${C.gold}" font-size="14" font-weight="800" opacity="0">평소값</text>`;
    s += `<line x1="40" x2="370" y1="${Y0}" y2="${Y0}" stroke="${C.line}"/>`;
    s += `<text class="m5-lbl" x="280" y="${Y0 - DAY * k - 12}" fill="${C.orange}" font-size="24" font-weight="900" text-anchor="middle" opacity="0">×1.94</text>`;
    return s + '</svg>';
  }

  document.getElementById('mtFig1').innerHTML = fig1();
  document.getElementById('mtFig2').innerHTML = fig2();
  document.getElementById('mtFig4').innerHTML = fig4();
  document.getElementById('mtFig5').innerHTML = fig5();
  const q = (sel) => [...frame.querySelectorAll(sel)];
  const one = (sel) => frame.querySelector(sel);
  const steps = q('.mt-step');
  const panels = q('.mt-panel').map((el) => ({ el, from: +el.dataset.from, to: +el.dataset.to,
    lines: [...el.querySelectorAll('.mt-line')].map((l) => ({ l, b: +l.dataset.beat })) }));
  const F = {
    m1cells: q('.m1-cell'), m1bars: q('.m1-bar'), m1med: q('.m1-med'), m1out: one('.m1-out'),
    m2bar: one('.m2-bar'), m2barlbl: one('.m2-barlbl'), m2ratio: one('.m2-ratio'), m2diff: q('.m2-diff'),
    m4hot: q('.m4-hot'), m4group: q('.m4-group'), m4ring: q('.m4-ring'), m4pin: one('.m4-pin'),
    m5base: q('.m5-base'), m5bar: one('.m5-bar'), m5lbl: one('.m5-lbl'),
  };
  const count = document.getElementById('mtCount');
  const head = document.getElementById('mtHead'), intro = document.getElementById('mtIntro'), rail = document.getElementById('mtRail');
  const next = document.getElementById('mtNext');
  const runner = Scene.makeRunner(document.getElementById('mtRunner'));
  const op = (els, v) => (Array.isArray(els) ? els : [els]).forEach((e) => e.setAttribute('opacity', v.toFixed(3)));

  Scrolly.register('ch05_method', (p) => {
    const B = p * NB;                                           // 지금 박자(소수)
    const at = (b) => smooth(b, b + IN, B);                     // 박자 b 의 등장도
    const inB = (b) => clamp(B - b);                            // 박자 b 안의 진행도 0~1

    // 제목: 박자 0 은 가운데 크게, 박자 1 부터 위로 작게
    const t0 = at(0.6);
    intro.style.opacity = (1 - t0).toFixed(3);
    intro.style.transform = `translateY(calc(-50% - ${(t0 * 3).toFixed(2)}cqw))`;
    const endOn = at(18);
    head.style.opacity = (t0 * (1 - endOn)).toFixed(3);
    rail.style.opacity = (at(0.8) * (1 - endOn)).toFixed(3);

    // 단계 패널·줄
    panels.forEach((P, i) => {
      const a = smooth(P.from - 0.05, P.from + 0.3, B) * (1 - smooth(P.to + 1 - 0.05, P.to + 1 + 0.25, B));
      P.el.style.setProperty('--a', a.toFixed(3));
      steps[i].style.setProperty('--a', a.toFixed(3));
      P.lines.forEach(({ l, b }, k) => {
        l.style.setProperty('--r', at(b).toFixed(3));
        const later = l.closest('.mt-text') && P.lines.slice(k + 1).find((x) => x.b > b);   // 다음 정보가 나오면 앞 줄은 흐려짐(표는 누적)
        l.style.setProperty('--dim', later ? at(later.b).toFixed(3) : '0');
      });
    });

    // 그림 1: 박자 2 에서 같은 요일 8칸이 하나씩 → 박자 3 막대·중앙값 선 → 박자 4 튄 날 강조
    F.m1cells.forEach((c) => { const on = inB(2) > 0.1 + +c.dataset.i * 0.09;
      c.setAttribute('fill', on ? 'rgba(63,193,176,.85)' : 'rgba(140,151,184,.08)'); });
    F.m1bars.forEach((b) => op(b, smooth(3 + +b.dataset.i * 0.03, 3.1 + +b.dataset.i * 0.03, B)));
    op(F.m1med, smooth(3.3, 3.5, B));
    const out = at(4);
    F.m1out.setAttribute('stroke', out > 0.5 ? C.orange : 'none'); F.m1out.setAttribute('stroke-width', '3');

    // 그림 2: 박자 6 막대가 선 위로 자람 → 7 ÷ → 8 −
    const g = smooth(6.05, 6.6, B), h2 = F2.day * g;
    F.m2bar.setAttribute('y', (F2.y0 - h2).toFixed(1)); F.m2bar.setAttribute('height', h2.toFixed(1));
    op(F.m2barlbl, g); op(F.m2ratio, at(7)); op(F.m2diff, at(8));

    // 그림 4: 박자 12 칸 켜짐 → 13 묶임 → 14 핀·1km
    F.m4hot.forEach((h) => op(h, 0.9 * smooth(12.1 + +h.dataset.i * 0.06, 12.2 + +h.dataset.i * 0.06, B)));
    op(F.m4group, at(13));
    const pin = at(14);
    op(F.m4pin, pin); F.m4pin.setAttribute('transform', `translate(0 ${(-(1 - pin) * 40).toFixed(1)})`);
    op(F.m4ring, smooth(14.25, 14.5, B));

    // 그림 5: 박자 15 평소 → 16 그날 카운트업·막대 → 17 ×1.94
    op(F.m5base, at(15));
    const c5 = smooth(16.05, 16.75, B), h5 = DAY * (H5 / MAX) * c5;
    F.m5bar.setAttribute('y', (Y0 - h5).toFixed(1)); F.m5bar.setAttribute('height', h5.toFixed(1));
    count.textContent = Math.round(BASE + (DAY - BASE) * c5).toLocaleString('en-US');
    op(F.m5lbl, at(17));

    // 박자 18: 다음 장 연결
    next.style.opacity = smooth(18.2, 18.55, B).toFixed(3);
    runner.pose(0, 0, 0);
  });
})();
