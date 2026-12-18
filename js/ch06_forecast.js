/* 06 · FORECAST (섹션 id ch06) — 이번 연말 예측 방법. 스크롤 진행도 p 로만 그린다(04 METHOD 와 같은 박자 엔진)
   문구 = b_ch06_copy.md (사용자 2026-12-17 21:26 확정) 그대로. 한 박자 = 정보 하나, 앞 줄 흐려짐·단계 접힘·되감기.
   박자 18개(12/18 11:07 수정): 0 제목 · 1~4 데이터셋 · 5 2주, 날짜별로(14칸 달력 × 3년) · 6~7 해마다 증가인원
             · 8~10 최근일수록 무겁게(같은 너비 막대, 높이 1:2:3 → 명동 값 ×1 ×2 ×3 → 합쳐져 예측 막대 + 카운트업 + 식)
             · 11~12 상위 30 + 키워드 · 13~16 분류(레드오션·올해 뜰 곳·블루오션·그 외) · 17 다음 장 연결
   숫자 대조(2026-12-17): 성탄 명동 증가인원(보정판) 2023 9,381.2 · 2024 17,376.0 · 2025 14,425.9 → 가중 14,568.5
   = 실행/연말예측_보정/.work/jyk.csv (성탄·11140550). 지도(상위 30·키워드·등급)도 같은 표의 성탄 값 → js/ch06_map.js
   04 · 06 · 08 대시보드 자리(dash0·dash1·dash2 = 대시보드 1·2·3)는 움직임 없음. 캡처(?ch=dash0&shot=0)용으로만 등록 */
(function () {
  ['dash0', 'dash1', 'dash2'].forEach((n) => Scrolly.register(n, () => {}));
  const frame = document.getElementById('fc');
  if (!frame || !window.FC_MAP) return;
  const { smooth, clamp, lerp } = Scene;
  const NB = 18, IN = 0.35;
  const C = { gold: '#F2C14E', teal: '#3FC1B0', orange: '#F08A3C', line: 'rgba(140,151,184,.35)', ink: '#0B1228', paper: '#F4F7FF', mute: '#8C97B8' };
  const M = window.FC_MAP;
  const V = [9381, 17376, 14426], PRED = 14569, YRS = ['2023', '2024', '2025'];   // 성탄 명동(반올림)

  const mapPaths = (cls) => M.d.map(([d, rank, g, kw], i) =>
    `<path class="${cls}" data-i="${i}" d="${d}" fill="rgba(140,151,184,.10)" stroke="rgba(140,151,184,.35)" stroke-width=".6"/>`).join('');

  /* ── 그림 1: 3년치 12월 → 키워드 25개 → 동 경계 지도 ── */
  function fig1() {
    let s = `<svg viewBox="0 0 400 520">`;
    YRS.forEach((y, r) => {
      const yy = 22 + r * 40;
      s += `<g class="f1-yr" opacity="0"><text x="0" y="${yy + 14}" fill="${C.gold}" font-size="14" font-weight="800">${y}.12</text>`;
      for (let d = 0; d < 31; d++) s += `<rect x="${78 + d * 10}" y="${yy}" width="8" height="18" fill="${d >= 23 ? C.gold : 'rgba(242,193,78,.35)'}"/>`;
      s += `</g>`;
    });
    for (let k = 0; k < 25; k++) {
      const c = k % 5, r = Math.floor(k / 5);
      s += `<rect class="f1-kw" data-i="${k}" x="${78 + c * 52}" y="${160 + r * 26}" width="44" height="18" rx="9" fill="none" stroke="${C.orange}" stroke-width="2" opacity="0"/>`;
    }
    const sc = 300 / M.w;
    s += `<g class="f1-map" opacity="0" transform="translate(78 300) scale(${sc.toFixed(4)})">` +
      M.d.map(([d]) => `<path d="${d}" fill="rgba(63,193,176,.12)" stroke="${C.teal}" stroke-width="1.6"/>`).join('') + `</g>`;
    return s + '</svg>';
  }

  /* ── 그림 3: 평소값 선 위로 올라온 만큼 = 증가인원 → 해마다 하나씩, 3개 ── */
  const F3 = { y0: 400, k: 300 / 17000 };
  function fig3() {
    let s = `<svg viewBox="0 0 420 500">`;
    s += `<line x1="30" x2="390" y1="${F3.y0}" y2="${F3.y0}" stroke="${C.gold}" stroke-width="3"/><text x="30" y="${F3.y0 - 10}" fill="${C.gold}" font-size="15" font-weight="800">평소값</text>`;
    s += `<rect class="f3-one" x="205" y="${F3.y0}" width="100" height="0" fill="${C.orange}" opacity=".9"/>`;
    V.forEach((v, i) => {
      const x = 110 + i * 95;
      s += `<rect class="f3-bar" data-i="${i}" data-h="${(v * F3.k).toFixed(1)}" x="${x}" y="${F3.y0}" width="70" height="0" fill="${C.orange}"/>`;
      s += `<text class="f3-lbl" x="${x + 35}" y="${F3.y0 + 28}" fill="${C.paper}" font-size="16" font-weight="800" text-anchor="middle" opacity="0">${YRS[i]}</text>`;
    });
    return s + '</svg>';
  }

  /* ── 그림 4: 같은 너비 막대, 높이 = 가중치 1:2:3 → 명동 값 ×1 ×2 ×3 → 합쳐져 예측 막대 하나 ── */
  const F4 = { y0: 420, u: 80, w: 74, gap: 44, ph: 260 };
  const F4X = V.map((_, i) => 210 - (F4.w * 1.5 + F4.gap) + i * (F4.w + F4.gap));
  const F4MX = 210 - 60, F4MW = 120;   // 합쳐진 예측 막대
  function fig4() {
    let s = `<svg viewBox="0 0 420 500">`;
    s += `<line x1="20" x2="400" y1="${F4.y0}" y2="${F4.y0}" stroke="${C.line}"/>`;
    V.forEach((v, i) => {
      const x = F4X[i], h = F4.u * (i + 1), cx = x + F4.w / 2;
      s += `<rect class="f4-bar" data-i="${i}" x="${x}" y="${F4.y0 - h}" width="${F4.w}" height="${h}" fill="rgba(242,193,78,${(.4 + i * .25).toFixed(2)})" opacity="0"/>`;
      s += `<text class="f4-w" x="${cx}" y="${F4.y0 - h / 2 + 8}" fill="${C.ink}" font-size="22" font-weight="900" text-anchor="middle" opacity="0">×${i + 1}</text>`;
      s += `<text class="f4-v" x="${cx}" y="${F4.y0 - h - 14}" fill="${C.paper}" font-size="17" font-weight="800" text-anchor="middle" opacity="0">${v.toLocaleString('en-US')}</text>`;
      s += `<text class="f4-y" x="${cx}" y="${F4.y0 + 26}" fill="${C.mute}" font-size="15" text-anchor="middle" opacity="0">${YRS[i]}</text>`;
    });
    s += `<text class="f4-p" x="210" y="${F4.y0 - F4.ph - 18}" fill="${C.orange}" font-size="26" font-weight="900" text-anchor="middle" opacity="0">+<tspan class="f4-pc">14,569</tspan>명</text>`;
    s += `<text class="f4-pl" x="210" y="${F4.y0 + 26}" fill="${C.mute}" font-size="15" text-anchor="middle" opacity="0">2026 예측 · 성탄 명동</text>`;
    return s + '</svg>';
  }

  /* ── 그림 2: 12/18~12/31 14칸 달력 줄 × 3년, 같은 날짜(12/24·25·31)끼리 세로로 비교 ── */
  function fig2() {
    const x0 = 62, cw = 23, ch = 30, y0 = 70, rg = 58, HI = { 24: C.gold, 25: C.gold, 31: C.gold };
    let s = `<svg viewBox="0 0 420 400">`;
    for (let d = 18; d <= 31; d++) {
      const x = x0 + (d - 18) * cw;
      if (HI[d]) s += `<rect class="f2-col" x="${x - 2}" y="${y0 - 8}" width="${cw}" height="${rg * 2 + ch + 16}" fill="none" stroke="${C.teal}" stroke-width="2" opacity="0"/>`;
    }
    YRS.forEach((y, r) => {
      const yy = y0 + r * rg;
      s += `<g class="f2-yr" opacity="0"><text x="0" y="${yy + 20}" fill="${C.gold}" font-size="14" font-weight="800">${y}</text>`;
      for (let d = 18; d <= 31; d++) s += `<rect x="${x0 + (d - 18) * cw}" y="${yy}" width="${cw - 4}" height="${ch}" fill="${HI[d] ? C.gold : 'rgba(242,193,78,.28)'}"/>`;
      s += `</g>`;
    });
    const ly = y0 + rg * 2 + ch + 34;
    s += `<g class="f2-lbl" opacity="0">`;
    [18, 24, 25, 31].forEach((d) => s += `<text x="${x0 + (d - 18) * cw + (cw - 4) / 2}" y="${ly}" fill="${HI[d] ? C.paper : C.mute}" font-size="${HI[d] ? 13 : 12}" font-weight="800" text-anchor="middle">${d === 18 ? '12/18' : d}</text>`);
    s += `<text x="${x0 + 7 * cw}" y="${ly + 34}" fill="${C.teal}" font-size="15" font-weight="800" text-anchor="middle">같은 날짜끼리 3년 비교</text></g>`;
    return s + '</svg>';
  }

  /* ── 그림 5·6: 서울 행정동 지도(성탄 예측) ── */
  function fig5() {
    let s = `<svg viewBox="-10 -40 ${M.w + 20} ${(M.h + 50).toFixed(0)}">` + mapPaths('f5-d');
    M.d.forEach(([, , , kw, px, py], i) => { if (kw) s += `<g class="f5-pin" data-i="${i}" opacity="0"><path d="M${px} ${py}c0 0 -7 -8 -7 -13a7 7 0 0 1 14 0c0 5 -7 13 -7 13z" fill="${C.orange}" stroke="${C.ink}" stroke-width="1"/><circle cx="${px}" cy="${py - 13}" r="2.4" fill="${C.ink}"/></g>`; });
    return s + '</svg>';
  }
  function fig6() { return `<svg viewBox="-10 -40 ${M.w + 20} ${(M.h + 50).toFixed(0)}">` + mapPaths('f6-d') + '</svg>'; }

  document.getElementById('fcFig1').innerHTML = fig1();
  document.getElementById('fcFig2').innerHTML = fig2();
  document.getElementById('fcFig3').innerHTML = fig3();
  document.getElementById('fcFig4').innerHTML = fig4();
  document.getElementById('fcFig5').innerHTML = fig5();
  document.getElementById('fcFig6').innerHTML = fig6();

  const q = (sel) => [...frame.querySelectorAll(sel)];
  const one = (sel) => frame.querySelector(sel);
  const steps = q('.mt-step');
  const panels = q('.mt-panel').map((el) => ({ el, from: +el.dataset.from, to: +el.dataset.to,
    lines: [...el.querySelectorAll('.mt-line')].map((l) => ({ l, b: +l.dataset.beat })) }));
  const F = {
    yr: q('.f1-yr'), kw: q('.f1-kw'), map1: one('.f1-map'),
    one3: one('.f3-one'), bar3: q('.f3-bar'), lbl3: q('.f3-lbl'),
    bar4: q('.f4-bar'), w4: q('.f4-w'), v4: q('.f4-v'), y4: q('.f4-y'), p4: one('.f4-p'), pl4: one('.f4-pl'), pc4: one('.f4-pc'),
    yr2: q('.f2-yr'), col2: q('.f2-col'), lbl2: one('.f2-lbl'),
    top5: q('.f5-d').filter((e) => M.d[+e.dataset.i][1]), pin5: q('.f5-pin'),
    g6: q('.f6-d').filter((e) => M.d[+e.dataset.i][2] <= 4),
  };
  const count = document.getElementById('fcCount');
  const head = document.getElementById('fcHead'), intro = document.getElementById('fcIntro'), rail = document.getElementById('fcRail');
  const next = document.getElementById('fcNext');
  const runner = Scene.makeRunner(document.getElementById('fcRunner'));
  const op = (els, v) => (Array.isArray(els) ? els : [els]).forEach((e) => e.setAttribute('opacity', v.toFixed(3)));
  const GC = { 1: '#E5484D', 2: '#F2C14E', 3: '#3FC1B0', 4: 'rgba(217,217,217,.32)' };   // 레드오션·올해 뜰 곳·블루오션·그 외(#d9d9d9)

  Scrolly.register('ch06_forecast', (p) => {
    const B = p * NB;
    const at = (b) => smooth(b, b + IN, B);

    // 제목 → 머리·단계 목록
    const t0 = at(0.6);
    intro.style.opacity = (1 - t0).toFixed(3);
    intro.style.transform = `translateY(calc(-50% - ${(t0 * 3).toFixed(2)}cqw))`;
    const endOn = at(17);
    head.style.opacity = (t0 * (1 - endOn)).toFixed(3);
    rail.style.opacity = (at(0.8) * (1 - endOn)).toFixed(3);

    // 단계 패널·줄 (같은 박자에 나온 줄끼리는 함께, 다음 박자 줄이 나오면 앞 줄 흐려짐)
    panels.forEach((P, i) => {
      const a = smooth(P.from - 0.05, P.from + 0.3, B) * (1 - smooth(P.to + 1 - 0.05, P.to + 1 + 0.25, B));
      P.el.style.setProperty('--a', a.toFixed(3));
      steps[i].style.setProperty('--a', a.toFixed(3));
      P.lines.forEach(({ l, b }, k) => {
        l.style.setProperty('--r', at(b).toFixed(3));
        const later = !l.classList.contains('fc-grade') && P.lines.slice(k + 1).find((x) => x.b > b);   // 등급 줄은 범례라 쌓임
        l.style.setProperty('--dim', later ? at(later.b).toFixed(3) : '0');
      });
    });

    // 그림 1: 1 3년 12월 · 2 키워드 25칸 · 4 지도 (앞 것은 흐려짐)
    const d1 = (b) => 1 - 0.6 * at(b);
    F.yr.forEach((g, i) => op(g, smooth(1.05 + i * 0.1, 1.3 + i * 0.1, B) * d1(2)));
    F.kw.forEach((r) => op(r, smooth(2.05 + +r.dataset.i * 0.012, 2.2 + +r.dataset.i * 0.012, B) * d1(4)));
    op(F.map1, at(4));

    // 그림 2: 5 3년 달력 줄이 차례로 → 같은 날짜 세로 틀
    F.yr2.forEach((g, i) => op(g, smooth(5.05 + i * 0.12, 5.3 + i * 0.12, B)));
    op(F.col2, smooth(5.45, 5.7, B)); op(F.lbl2, smooth(5.45, 5.7, B));

    // 그림 3: 6 막대 하나(증가인원) → 7 해마다 3개
    const g1 = smooth(6.05, 6.5, B) * (1 - at(7)), h1 = 13615 * F3.k * g1;
    F.one3.setAttribute('y', (F3.y0 - h1).toFixed(1)); F.one3.setAttribute('height', h1.toFixed(1));
    F.bar3.forEach((r, i) => { const h = +r.dataset.h * smooth(7.05 + i * 0.1, 7.4 + i * 0.1, B);
      r.setAttribute('y', (F3.y0 - h).toFixed(1)); r.setAttribute('height', h.toFixed(1)); });
    op(F.lbl3, at(7));

    // 그림 4: 8 같은 너비·높이 1:2:3 막대(×1 ×2 ×3) → 9 위에 명동 값 → 10 가운데로 모여 예측 막대 하나 + 카운트업
    const mg = smooth(10.05, 10.7, B);
    F.bar4.forEach((r, i) => {
      const h = lerp(F4.u * (i + 1), F4.ph, mg), w = lerp(F4.w, F4MW, mg);
      r.setAttribute('x', lerp(F4X[i], F4MX, mg).toFixed(1)); r.setAttribute('width', w.toFixed(1));
      r.setAttribute('y', (F4.y0 - h).toFixed(1)); r.setAttribute('height', h.toFixed(1));
      r.setAttribute('fill', mg > 0.98 ? C.orange : `rgba(242,193,78,${(.4 + i * .25).toFixed(2)})`);
      op(r, smooth(8.05 + i * 0.1, 8.35 + i * 0.1, B));
    });
    const out = 1 - smooth(10.05, 10.35, B);
    op(F.w4, at(8) * out); op(F.y4, at(8) * out); op(F.v4, at(9) * out);
    const pin = smooth(10.5, 10.8, B);
    op(F.p4, pin); op(F.pl4, pin);
    const cnt = Math.round(PRED * mg).toLocaleString('en-US');
    count.textContent = cnt; F.pc4.textContent = cnt;

    // 그림 5: 11 상위 30 동이 순위대로 금색 → 12 키워드 핀
    F.top5.forEach((e) => { const r = M.d[+e.dataset.i][1], on = smooth(11.05 + r * 0.022, 11.12 + r * 0.022, B);
      e.setAttribute('fill', on > 0.5 ? C.gold : 'rgba(140,151,184,.10)'); });
    F.pin5.forEach((g, k) => { const t = smooth(12.05 + k * 0.01, 12.3 + k * 0.01, B);
      op(g, t); g.setAttribute('transform', `translate(0 ${(-(1 - t) * 30).toFixed(1)})`); });

    // 그림 6: 13 레드오션 → 14 올해 뜰 곳 → 15 블루오션 → 16 그 외, 박자마다 그 분류 동이 칠해짐
    F.g6.forEach((e) => { const g = M.d[+e.dataset.i][2], on = at(12 + g) > 0.5;
      e.setAttribute('fill', on ? GC[g] : 'rgba(140,151,184,.10)');
      e.setAttribute('stroke', on && g < 4 ? C.ink : 'rgba(140,151,184,.35)');
      e.setAttribute('stroke-width', on && g < 4 ? '.8' : '.6'); });

    // 박자 17: 다음 장 연결
    next.style.opacity = smooth(17.2, 17.55, B).toFixed(3);
    runner.pose(0, 0, 0);
  });
})();
