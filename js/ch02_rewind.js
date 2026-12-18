/* 01 타이틀 + 02 되감기 — 한 무대에서 스크롤 진행도 p(0~1)로만 그린다 (2026-12-17 20:43 순서 변경)
   구간
     0.00~0.06  타이틀: '올 한해는 어땠을까요??' + 노란 로고, 오른쪽 위 2026.12.18, 왼쪽 위 ▶ PLAY, 러니 서 있음
     0.06~0.18  타이틀이 지직거리며 흐려짐 → ◀◀ REWIND 등장, 가운데 날짜 12.18 나타남
     0.18~0.85  날짜 12.18 → 1.1 거꾸로, 배경 반대로, 계절색 거꾸로, 눈 위로, 뒷걸음
     0.85~1.00  2026.01.01 도착 · 번쩍 · 도착 문구
   구간 경계를 바꾸려면 아래 PH 만 고치면 된다. 무대(하늘·배경·러니)는 js/scene.js */
(function () {
  const PH = { glitch: 0.06, rewind: 0.18, arrive: 0.85 };
  const DAYS_BACK = 351;              // 2026-12-18 → 2026-01-01
  const START = new Date(2026, 11, 18);

  const $ = (id) => document.getElementById(id);
  const frame = $('rw');
  if (!frame) return;
  const { clamp, smooth, frac, lerp, hash } = Scene;
  const S = Scene.mount(frame);

  /* ── 타이틀 ── */
  const veil = $('rwVeil'), tq = $('yrQ'), logo = $('yrLogo'), parts = [...logo.children], dateBox = $('dateNum').parentElement;

  /* ── 찢김 줄 ── */
  const tears = []; const tBox = $('rwTears');
  for (let i = 0; i < 5; i++) { const t = document.createElement('div'); t.className = 'tear'; tBox.appendChild(t); tears.push(t); }

  const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const SEASON_KO = (m) => (m === 11 || m <= 1) ? '겨울' : m <= 4 ? '봄' : m <= 7 ? '여름' : '가을';
  const SEASON_PT = (m) => (m === 11 || m <= 1) ? 'snow' : m <= 4 ? 'petal' : m <= 7 ? 'rain' : 'leaf';
  const pad = (n) => String(n).padStart(2, '0');

  // 끝 값(되감기 마지막 순간)을 미리 계산해 두어 도착 구간에서 그대로 멈추게
  const EASE = (c) => 0.45 * c + 0.55 * (c * c * (3 - 2 * c));
  const SNOW0 = 0.4;                  // 타이틀 구간 끝의 눈 위치
  const END = { run: -90, bg: -30, snow: SNOW0 - 26 };

  function render(p) {
    let run, bg, snow, glitch = 0, rew = 0, arrive = 0, flash = 0, back = 0, amp = 1, lean = 6, mode = '▶ PLAY';
    let title = 0, titleRgb = 0, dateOn = 1, tcDate = false;
    const q = Math.floor(p * 400);                        // 지직 무늬용(스크롤 위치마다 고정된 값)
    if (p < PH.glitch) {                                  // ⓪ 타이틀
      const a = p / PH.glitch;
      run = 0; bg = 0; snow = a * SNOW0; amp = 0; lean = 0;
      title = 1; dateOn = 0; tcDate = true;
    } else if (p < PH.rewind) {                           // ① 타이틀 지직 → REWIND
      const b = (p - PH.glitch) / (PH.rewind - PH.glitch);
      const st = Math.sin(b * Math.PI * 7) * 0.08 * b;    // 테이프가 걸린 듯 앞뒤로 덜컥
      run = st * 3; bg = st; snow = SNOW0 + st; amp = smooth(0.5, 1, b);
      glitch = clamp(b * 0.9 + (hash(q, 1) > 0.6 ? 0.35 : 0));
      title = 1 - smooth(0.15, 0.75, b); titleRgb = smooth(0, 0.5, b);
      dateOn = smooth(0.45, 0.9, b); tcDate = b < 0.4;
      rew = smooth(0.35, 0.75, b);
      lean = lerp(0, -7, smooth(0.5, 1, b));
      if (b > 0.4) mode = '◀◀ REW';
    } else if (p < PH.arrive) {                           // ③ 되감기
      const c = (p - PH.rewind) / (PH.arrive - PH.rewind), e = EASE(c);
      run = -e * 90; bg = -e * 30; snow = SNOW0 - e * 26;
      back = Math.round(e * DAYS_BACK);
      glitch = 0.5 + 0.4 * hash(q, 2);
      rew = (Math.floor(c * 36) % 2) ? 0.55 : 1;
      lean = -7; mode = '◀◀ REW ×' + (c < 0.15 || c > 0.85 ? 4 : 32);
    } else {                                              // ④ 도착
      const d = (p - PH.arrive) / (1 - PH.arrive);
      run = END.run; bg = END.bg; snow = END.snow + d * 0.6;  // 눈만 다시 천천히 내림(재생)
      back = DAYS_BACK;
      glitch = Math.max(0, 1 - d * 7) * 0.6;
      rew = 1 - smooth(0, 0.08, d);
      flash = d < 0.06 ? d / 0.06 : Math.max(0, 1 - (d - 0.06) / 0.22);
      arrive = smooth(0.12, 0.4, d);
      amp = 1 - smooth(0, 0.15, d); lean = lerp(-7, 0, smooth(0, 0.15, d));
      mode = d < 0.1 ? '■ STOP' : '▶ PLAY';
    }

    // 날짜·계절
    const day = new Date(START); day.setDate(START.getDate() - back);
    const m = day.getMonth();
    const doy = Math.round((day - new Date(2026, 0, 1)) / 864e5) + 1;
    $('dateNum').textContent = `${day.getFullYear()}.${pad(m + 1)}.${pad(day.getDate())}`;
    $('dateSub').textContent = `${MON[m]} · ${SEASON_KO(m)}`;
    S.palette(doy);
    const tape = Math.max(0, doy - 1);
    $('osdTc').textContent = tcDate ? '2026.12.18' : `SP 00:${pad(Math.floor(tape / 60))}:${pad(Math.floor(tape % 60))}`;
    $('osdTc').classList.toggle('osd-date', tcDate);

    // 타이틀 (지직거리며 흐려짐)
    veil.style.opacity = (title * 0.9).toFixed(3);
    tq.style.opacity = title.toFixed(3);
    parts.forEach((el, i) => {
      const jit = titleRgb > 0 ? (hash(q, i + 60) - 0.5) * 3 * titleRgb : 0;
      el.style.opacity = (title * (titleRgb > 0 && hash(q, i + 70) < 0.25 ? 0.4 : 1)).toFixed(3);
      el.style.transform = `translateX(${jit.toFixed(2)}cqw) scale(${(1 + 0.04 * titleRgb).toFixed(3)})`;
    });
    tq.style.transform = `translateX(${(titleRgb > 0 ? (hash(q, 80) - 0.5) * 2 * titleRgb : 0).toFixed(2)}cqw)`;
    logo.style.setProperty('--yr-rgb', (titleRgb * 1.2).toFixed(3) + 'cqw');
    $('osdMode').textContent = mode;

    // 배경 흐름 (bg 가 늘면 왼쪽으로, 줄면 오른쪽으로) · 입자
    S.scroll(bg);
    S.particles(snow, bg, SEASON_PT(m));

    // 캐릭터
    S.runner.pose(run * Math.PI * 2, amp, lean);

    // VHS
    frame.style.setProperty('--glitch', glitch.toFixed(3));
    frame.style.setProperty('--rgb', (glitch * 0.45).toFixed(3) + 'cqw');
    $('rwBand').style.top = (frac(snow * 0.7) * 110 - 10).toFixed(2) + '%';
    tears.forEach((t, i) => {
      const on = glitch > 0.05 && hash(q, i + 10) < glitch * 0.8;
      t.style.opacity = on ? (0.4 + 0.6 * hash(q, i + 20)).toFixed(2) : 0;
      t.style.top = (hash(q, i + 30) * 96).toFixed(1) + '%';
      t.style.height = (0.4 + hash(q, i + 40) * 2.4).toFixed(2) + '%';
      t.style.transform = `translateX(${((hash(q, i + 50) - 0.5) * 8).toFixed(1)}%)`;
    });
    const fx = glitch > 0.02;
    frame.querySelectorAll('.rw-layer, .rw-runner').forEach((el) => el.classList.toggle('rw-world-fx', fx));

    $('rwRewind').style.opacity = rew.toFixed(2);
    $('rwFlash').style.opacity = (flash * 0.85).toFixed(3);
    dateBox.style.opacity = (dateOn * (1 - arrive)).toFixed(3);   // 도착 문구가 같은 자리에서 위 날짜를 대신함
    const ar = $('rwArrive'); ar.style.opacity = arrive.toFixed(3);
    ar.style.transform = `scale(${(0.94 + 0.06 * arrive).toFixed(3)})`;
  }

  Scrolly.register('ch02_rewind', render);
})();
