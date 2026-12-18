/* 08 결말 — 러니가 앞으로 걸어서 2027 정류장에 도착 (2026-12-18, 11:58 멘트판). 스크롤 진행도 p(0~1)로만 그린다.
   첫 장면(01·02)의 수미상관: 되감기 때 뒷걸음질쳤던 러니가 이번엔 ▶▶ 앞으로 걷는다.
   구간 (섹션 길이 480vh)
     0.00~0.05  2026.12.18 오늘, 러니 서 있음 (▶ PLAY)
     0.05~0.72  ▶▶ 걷기. 오른쪽 위 날짜·눈금 줄 12.18 → 12.31
                SAY1 0.10~0.18  왼쪽 위 1줄 「올해 서울은 → 축제와 연휴에 몰렸고」
                SAY2 0.28~0.36  그 아래 2줄 「연말은 → 어디로 갈지 미리 볼 수 있습니다」 (1줄은 남음)
                0.45쯤부터 오른쪽에서 「2027」 정류장이 다가오고, 끝에서 러니가 천천히 멈춤
                CD 0.615~0.72  가운데 큰 숫자 3 → 2 → 1 (눈금 줄 숨김), 1 다음 바로 도착
     0.72~1.00  도착: 번쩍 → 2027.01.01, 정류장 불빛 → 오른쪽 위 END1 「2027 정류장 도착」 → END2 「내년에도 → RE : PLAY SEOUL」 → END3 「감사합니다」
   구간 경계 = PH · SAY · END, 문구 = index.html #ch08 안 */
(function () {
  const PH = { walk: 0.05, arrive: 0.72 };
  const SAY = [[0.10, 0.18], [0.28, 0.36]];               // 1줄 · 2줄 나타나는 구간
  const END = [[0.78, 0.84], [0.85, 0.90], [0.91, 0.95]];  // 도착 문구 세 줄
  const CD = [0.615, 0.72];                                // 카운트다운 3·2·1 구간(끝 = 도착)
  const BG_END = 10;          // 걷는 동안 배경이 흐르는 양
  const STOP_AT = 46;         // 정류장 기둥이 멈추는 자리(무대 너비 %)
  const NEAR_SPEED = 22;      // 배경 1만큼 흐를 때 가까운 겹이 움직이는 거리(무대 너비 %) — scene.js scroll()과 같게
  const DAYS = 13;            // 12.18 → 12.31

  const $ = (id) => document.getElementById(id);
  const frame = $('ed');
  if (!frame) return;
  const { clamp, smooth } = Scene;
  const S = Scene.mount(frame);
  S.palette(360);              // 한겨울 밤 색

  /* 정류장 그림 */
  const stop = $('edStop');
  stop.innerHTML = `<svg viewBox="0 0 220 300" aria-label="2027 정류장">
    <defs><radialGradient id="edHalo"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".7"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>
    <circle class="st-halo" cx="40" cy="62" r="80"/>
    <rect class="st-glass" x="96" y="160" width="104" height="118" rx="3"/>
    <rect class="st-pole" x="92" y="150" width="6" height="150"/><rect class="st-pole" x="198" y="150" width="6" height="150"/>
    <rect class="st-roof" x="80" y="142" width="134" height="12" rx="4"/><rect class="st-roof-edge" x="80" y="152" width="134" height="3"/>
    <ellipse class="st-lamp" cx="147" cy="160" rx="18" ry="3"/>
    <rect class="st-bench" x="112" y="248" width="76" height="8" rx="3"/><rect class="st-bench" x="118" y="256" width="5" height="22"/><rect class="st-bench" x="177" y="256" width="5" height="22"/>
    <rect class="st-board" x="56" y="178" width="26" height="40" rx="2"/>
    <line class="st-board-line" x1="61" y1="188" x2="77" y2="188"/><line class="st-board-line" x1="61" y1="196" x2="77" y2="196"/><line class="st-board-line" x1="61" y1="204" x2="72" y2="204"/>
    <rect class="st-pole" x="36" y="96" width="8" height="204"/>
    <circle class="st-sign" cx="40" cy="62" r="38"/>
    <text class="st-num" x="40" y="72" text-anchor="middle">2027</text>
    <text class="st-cap" x="40" y="42" text-anchor="middle">정류장</text>
  </svg>`;

  /* 12.18 ~ 2027 눈금 줄 */
  const line = $('edLine'), fill = $('edFill'), ticks = [];
  const LAB = { 0: ['12.18', '오늘'], 6: ['12.24', '이브'], 7: ['12.25', '성탄'], 13: ['12.31', ''], 14: ['01.01', '2027'] };
  for (let i = 0; i <= DAYS + 1; i++) {
    const x = (i / (DAYS + 1)) * 100;
    const t = document.createElement('div'); t.className = 'ed-tick' + (i === DAYS + 1 ? ' big' : ''); t.style.left = x + '%'; line.appendChild(t);
    let lab = null;
    if (LAB[i]) { lab = document.createElement('div'); lab.className = 'ed-tick-lab'; lab.style.left = x + '%';
      lab.innerHTML = LAB[i][0] + (LAB[i][1] ? `<b>${LAB[i][1]}</b>` : ''); line.appendChild(lab); }
    ticks.push({ t, lab });
  }

  const pad = (n) => String(n).padStart(2, '0');

  const say = [$('edSay1'), $('edSay2')], ends = [$('edEnd1'), $('edEnd2'), $('edEnd3')];
  const show = (el, t, dx, dy) => { el.style.opacity = t.toFixed(3);
    el.style.transform = `translate(${((1 - t) * dx).toFixed(2)}cqw, ${((1 - t) * dy).toFixed(2)}cqw)`; };

  const cn = $('edCount');

  function render(p) {
    let cdN = '', cdT = 0, cdS = 1;
    let amp = 0.75, lean = 3, mode = '▶▶ FF', flash = 0, glow = 0, credit = 0, lineOn = 1, newYear = false;

    // 걷기: 배경은 걷는 내내 흐르고 끝에서 천천히 멈춘다
    const w = clamp((p - PH.walk) / (PH.arrive - PH.walk));
    const bg = BG_END * (1 - Math.pow(1 - w, 1.6));
    const run = bg * 2.6;                                      // 걸음 수(배경 흐름에 맞춤)
    let idx = Math.min(DAYS, Math.floor(w * (DAYS + 0.999)));

    if (p < PH.walk) {                                         // ① 서 있음
      amp = 0; lean = 0; mode = '▶ PLAY'; idx = 0;
    } else if (p < PH.arrive) {                                // ② 걷기 → 정류장 앞에서 천천히 멈춤
      const slow = 1 - smooth(0.9, 1, w);
      amp = 0.75 * smooth(0, 0.04, w) * slow; lean = 3 * slow;
      if (w > 0.95) mode = '▶ PLAY';
      if (p >= CD[0]) {                                        // 3 → 2 → 1: 칸마다 크게 떴다가 사라짐
        const c = (p - CD[0]) / (CD[1] - CD[0]) * 3, k = Math.min(2, Math.floor(c)), f = c - k;
        cdN = String(3 - k);
        cdT = smooth(0, 0.18, f) * (1 - smooth(0.78, 1, f));
        cdS = 1.35 - 0.35 * smooth(0, 0.3, f);
        lineOn = 0;
      }
    } else {                                                   // ③ 도착
      const d = (p - PH.arrive) / (1 - PH.arrive);
      amp = 0; lean = 0; newYear = true; idx = DAYS + 1;
      flash = d < 0.05 ? d / 0.05 : Math.max(0, 1 - (d - 0.05) / 0.2);
      glow = smooth(0.02, 0.2, d);
      lineOn = 0;                                              // 카운트다운 때 숨긴 눈금 줄은 다시 안 나옴
      credit = smooth(0.85, 1, d);
      mode = d < 0.12 ? '■ STOP' : '▶ PLAY';
    }

    // 날짜(오른쪽 위 화면 글자)
    const dateTxt = newYear ? '2027.01.01' : `2026.12.${pad(18 + idx)}`;
    $('edOsdMode').textContent = mode;
    $('edOsdTc').textContent = dateTxt;

    // 눈금 줄
    const pos = newYear ? DAYS + 1 : idx;
    fill.style.width = (pos / (DAYS + 1) * 100).toFixed(2) + '%';
    ticks.forEach((k, i) => { k.t.classList.toggle('on', i <= pos); if (k.lab) k.lab.classList.toggle('on', i === pos); });
    line.style.opacity = lineOn.toFixed(3);
    if (cdN) cn.textContent = cdN;
    cn.style.opacity = cdT.toFixed(3);
    cn.style.transform = `scale(${cdS.toFixed(3)})`;

    // 멘트 두 줄(왼쪽 위) · 도착 문구(오른쪽 위)
    say.forEach((el, i) => show(el, smooth(SAY[i][0], SAY[i][1], p), -1.2, 0));
    ends.forEach((el, i) => show(el, smooth(END[i][0], END[i][1], p), 0, 1.2));

    // 무대 · 러니 · 정류장
    S.scroll(bg);
    S.particles(p * 5, bg, 'snow');
    S.runner.pose(run * Math.PI * 2, amp, lean);
    stop.style.left = (STOP_AT + (BG_END - bg) * NEAR_SPEED).toFixed(2) + '%';
    frame.style.setProperty('--glow', glow.toFixed(3));

    $('edFlash').style.opacity = (flash * 0.85).toFixed(3);
    $('edVeil').style.opacity = '1';
    $('edCredit').style.opacity = credit.toFixed(3);
  }

  Scrolly.register('ch08_ending', render);
})();
