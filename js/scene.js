/* 겨울 밤 한강 무대 — 1·2·3장이 같이 쓴다 (02 장면에서 떼어 냄)
   Scene.mount(frame) 가 하늘·달·스카이라인·다리·강변길·입자·러니를 frame 맨 아래 겹에 넣고 조작 함수를 돌려준다.
   움직임은 모두 호출하는 쪽이 넘기는 값(스크롤 진행도에서 나온 값)으로만 정해진다. 타이머 없음. */
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const frac = (x) => ((x % 1) + 1) % 1;
  const lerp = (a, b, t) => a + (b - a) * t;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ── 배경 타일(SVG). 같은 타일 2장을 이어 끝없이 흐르게 ── */
  function farTile() {
    const r = rng(7); let s = '';
    s += '<path class="c-far" d="M0 220 L120 170 L210 200 L330 120 L430 180 L560 140 L700 200 L820 150 L940 190 L1080 130 L1200 185 L1330 150 L1460 200 L1600 220 L1600 360 L0 360Z"/>';
    s += '<polygon class="c-far2" points="356,360 374,70 386,70 404,360"/><rect class="c-far2" x="378.5" y="18" width="3" height="54"/>';
    s += '<path class="c-far2" d="M930 360 Q1090 210 1250 360Z"/>';
    s += '<rect class="c-far2" x="1085" y="130" width="10" height="160"/><rect class="c-far2" x="1070" y="112" width="40" height="22" rx="7"/>';
    s += '<rect class="c-far2" x="1088.5" y="40" width="3" height="74"/><circle class="c-acc" cx="1090" cy="40" r="4"/>';
    let x = 0;
    while (x < 1600) {
      const w = 38 + r() * 54, h = 50 + r() * 130;
      if (!(x + w > 960 && x < 1220)) {
        s += `<rect class="c-far" x="${x.toFixed(1)}" y="${(360 - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
        for (let wy = 360 - h + 10; wy < 350; wy += 14) for (let wx = x + 7; wx < x + w - 8; wx += 11)
          if (r() < 0.22) s += `<rect class="c-win" x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="4" height="6"/>`;
      }
      x += w + 4 + r() * 14;
    }
    return `<svg viewBox="0 0 1600 360" preserveAspectRatio="none">${s}</svg>`;
  }
  function midTile() {
    let s = '<rect class="c-mid" x="0" y="98" width="1600" height="12"/>';
    for (let k = 0; k < 8; k++) {
      const x = k * 200;
      s += `<path class="s-mid" stroke-width="7" d="M${x + 10} 108 Q${x + 100} 26 ${x + 190} 108"/>`;
      for (let h = 1; h < 6; h++) { const hx = x + 10 + h * 30; const t = (hx - x - 10) / 180;
        const ay = 108 * (1 - t) ** 2 + 2 * (1 - t) * t * 26 + t * t * 108;
        s += `<line class="s-mid" stroke-width="2" x1="${hx}" y1="${ay.toFixed(1)}" x2="${hx}" y2="100"/>`; }
    }
    for (let k = 0; k <= 8; k++) s += `<rect class="c-mid" x="${k * 200 - 8}" y="108" width="16" height="90"/>`;
    for (let x = 20; x < 1600; x += 40) s += `<circle class="c-acc" cx="${x}" cy="95" r="2.4" opacity=".85"/>`;
    return `<svg viewBox="0 0 1600 198" preserveAspectRatio="none">${s}</svg>`;
  }
  let glowId = 0;
  function nearTile() {
    const g = 'lampGlow' + (glowId++);
    let s = `<defs><radialGradient id="${g}"><stop offset="0" stop-color="#FFE7A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE7A8" stop-opacity="0"/></radialGradient></defs>`;
    for (const lx of [300, 1100]) {
      s += `<circle cx="${lx + 30}" cy="66" r="95" fill="url(#${g})"/>`;
      s += `<rect class="c-far2" x="${lx - 4}" y="56" width="8" height="216"/><rect class="c-far2" x="${lx}" y="54" width="32" height="5"/>`;
      s += `<ellipse class="c-far2" cx="${lx + 32}" cy="62" rx="15" ry="6"/><circle class="c-lamp" cx="${lx + 32}" cy="67" r="5"/>`;
    }
    s += '<line class="s-rail" stroke-width="6" x1="0" y1="216" x2="1600" y2="216"/><line class="s-rail" stroke-width="3" x1="0" y1="242" x2="1600" y2="242"/>';
    for (let x = 10; x < 1600; x += 50) s += `<rect class="c-far2" x="${x}" y="216" width="5" height="56"/>`;
    s += '<rect class="c-near" x="0" y="270" width="1600" height="180"/><rect class="c-far2" x="0" y="270" width="1600" height="4"/>';
    for (let x = 20; x < 1600; x += 120) s += `<rect x="${x}" y="350" width="60" height="4" fill="rgba(255,255,255,.08)"/>`;
    return `<svg viewBox="0 0 1600 450" preserveAspectRatio="none">${s}</svg>`;
  }

  /* ── 러니: 귤빛 동글이 + 청록 목도리 + 남색 비니 (오리지널) ── */
  const RUNNER_SVG = `
  <svg class="runner-svg" viewBox="-60 -150 120 160" aria-label="러니">
    <g class="r-ab"><rect x="-4" y="-58" width="9" height="20" rx="4.5" fill="#C9692A"/><circle cx="0.5" cy="-37" r="5.5" fill="#1E7F75"/></g>
    <g class="r-lb"><rect x="-6" y="-30" width="12" height="26" rx="6" fill="#1B2547"/><ellipse cx="4" cy="-4" rx="11" ry="6" fill="#0F1630"/></g>
    <g class="r-body">
      <g class="r-scarf">
        <path d="M-14 -62 C-34 -64 -44 -56 -58 -60 L-56 -48 C-42 -46 -32 -52 -14 -50 Z" fill="#2FA79A"/>
        <path d="M-40 -58 l0 10 M-48 -59 l0 10" stroke="#1E7F75" stroke-width="3"/>
      </g>
      <ellipse cx="0" cy="-62" rx="34" ry="36" fill="#F08A3C"/>
      <ellipse cx="-10" cy="-76" rx="12" ry="8" fill="#F6A866" opacity=".7"/>
      <ellipse cx="12" cy="-70" rx="4" ry="5.5" fill="#1B1B24"/><ellipse cx="24" cy="-70" rx="4" ry="5.5" fill="#1B1B24"/>
      <circle cx="13.3" cy="-72" r="1.4" fill="#fff"/><circle cx="25.3" cy="-72" r="1.4" fill="#fff"/>
      <path d="M14 -59 q5 4 10 0" stroke="#1B1B24" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M-30 -52 Q0 -38 30 -52 L30 -42 Q0 -28 -30 -42 Z" fill="#2FA79A"/>
      <path d="M-20 -47 l2 9 M-8 -43 l2 9 M6 -43 l2 9 M18 -46 l2 9" stroke="#1E7F75" stroke-width="2.6"/>
      <path d="M-30 -84 Q-28 -110 0 -112 Q28 -110 30 -84 Z" fill="#26346B"/>
      <rect x="-32" y="-90" width="64" height="11" rx="5" fill="#33468A"/>
      <circle cx="2" cy="-116" r="8" fill="#F2C14E"/>
    </g>
    <g class="r-lf"><rect x="-6" y="-30" width="12" height="26" rx="6" fill="#26346B"/><ellipse cx="4" cy="-4" rx="11" ry="6" fill="#141C3B"/></g>
    <g class="r-af"><rect x="-4" y="-58" width="9" height="20" rx="4.5" fill="#D9742C" stroke="#B85E22" stroke-width="1.2"/><circle cx="0.5" cy="-37" r="5.5" fill="#2FA79A"/></g>
  </svg>`;

  /* runner_1.png… 또는 runner.png 가 있으면 SVG 대신 그림을 쓴다(모든 장 공통) */
  const RUNNER_FRAMES_MAX = 12;
  const runners = [];
  let frames = [];
  function probe(src) { return new Promise((ok) => { const i = new Image(); i.onload = () => ok(src); i.onerror = () => ok(null); i.src = src; }); }
  (async function () {
    for (let n = 1; n <= RUNNER_FRAMES_MAX; n++) { const f = await probe(`runner_${n}.png`); if (!f) break; frames.push(f); }
    if (!frames.length) { const one = await probe('runner.png'); if (one) frames = [one]; }
    if (!frames.length) return;
    for (const R of runners) { R.svg.style.display = 'none'; R.img.hidden = false; R.img.src = frames[0]; R.pose(R.last.phi, R.last.amp, R.last.lean); }
  })();

  function makeRunner(host, cls) {
    const el = document.createElement('div');
    el.className = 'rw-runner ' + (cls || '');
    el.innerHTML = '<div class="rw-shadow"></div>' + RUNNER_SVG + '<img class="runner-img" alt="" hidden>';
    host.appendChild(el);
    const q = (c) => el.querySelector(c);
    const R = { el, svg: q('.runner-svg'), img: q('.runner-img'), last: { phi: 0, amp: 0, lean: 0 } };
    const L = { lf: q('.r-lf'), lb: q('.r-lb'), af: q('.r-af'), ab: q('.r-ab'), body: q('.r-body'), scarf: q('.r-scarf') };
    R.pose = function (phi, amp, lean) {
      R.last = { phi, amp, lean };
      const sn = Math.sin(phi) * amp, bob = Math.abs(Math.sin(phi)) * amp;
      el.style.transform = `translateY(${(-bob * 0.45).toFixed(3)}cqw) rotate(${lean.toFixed(2)}deg)`;
      if (frames.length) { R.img.src = frames[Math.floor(frac(phi / (Math.PI * 2)) * frames.length) % frames.length]; return; }
      L.lf.setAttribute('transform', `rotate(${(34 * sn).toFixed(1)} 0 -30)`);
      L.lb.setAttribute('transform', `rotate(${(-34 * sn).toFixed(1)} 0 -30)`);
      L.af.setAttribute('transform', `rotate(${(-42 * sn).toFixed(1)} 0 -56)`);
      L.ab.setAttribute('transform', `rotate(${(42 * sn).toFixed(1)} 0 -56)`);
      L.body.setAttribute('transform', `translate(0 ${(-bob * 3).toFixed(1)})`);
      L.scarf.setAttribute('transform', `rotate(${(Math.sin(phi * 2) * 7 * amp).toFixed(1)} -14 -56)`);
    };
    runners.push(R);
    R.pose(0, 0, 0);
    return R;
  }

  /* ── 계절 팔레트 (날짜 → 색) ── */
  const PAL = {
    winter: { 'sky-top': '#0B1430', 'sky-bot': '#1F2F5E', far: '#22335F', 'far-2': '#2C3F72', mid: '#17244A', near: '#0D1632', water: '#12204A', accent: '#F2C14E', win: '#F2C14E' },
    spring: { 'sky-top': '#17133A', 'sky-bot': '#5A4682', far: '#43376A', 'far-2': '#54467E', mid: '#2D2652', near: '#171334', water: '#2A2357', accent: '#F4A6C0', win: '#FFD7E4' },
    summer: { 'sky-top': '#071E2C', 'sky-bot': '#145A62', far: '#1A4853', 'far-2': '#225A64', mid: '#10363F', near: '#091F27', water: '#0F3D47', accent: '#3FC1B0', win: '#BFF3EA' },
    autumn: { 'sky-top': '#190F2C', 'sky-bot': '#5E2F36', far: '#4A2A3C', 'far-2': '#5C3546', mid: '#331C2E', near: '#1B0F1E', water: '#3A1E30', accent: '#F08A3C', win: '#F7B26B' },
  };
  const KEYS = [[1, 'winter'], [45, 'winter'], [85, 'spring'], [130, 'spring'], [175, 'summer'], [235, 'summer'], [270, 'autumn'], [318, 'autumn'], [345, 'winter'], [366, 'winter']];
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const toHex = (a) => '#' + a.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

  function mount(frame, opt = {}) {
    frame.classList.add('scene');
    const box = document.createElement('div'); box.className = 'scene-base';
    box.innerHTML = '<div class="rw-sky"></div><div class="rw-moon"></div>' +
      '<div class="rw-layer rw-far" data-k="0.18"></div><div class="rw-water"></div>' +
      '<div class="rw-layer rw-mid" data-k="0.45"></div><div class="rw-layer rw-near" data-k="1"></div>' +
      '<div class="rw-particles season-snow"></div>';
    frame.prepend(box);
    const layers = [];
    for (const [sel, make] of [['.rw-far', farTile], ['.rw-mid', midTile], ['.rw-near', nearTile]]) {
      const el = box.querySelector(sel);
      const track = document.createElement('div'); track.className = 'rw-track';
      track.innerHTML = make() + make(); el.appendChild(track);
      layers.push({ track, k: parseFloat(el.dataset.k) });
    }
    const pBox = box.querySelector('.rw-particles'); const pr = rng(42); const P = [];
    for (let i = 0; i < (opt.particles || 80); i++) {
      const d = document.createElement('div'); d.className = 'pt'; pBox.appendChild(d);
      P.push({ d, x: pr(), y: pr(), v: 0.6 + pr() * 0.8, w: pr() * 6.28, s: 0.6 + pr() * 0.9, rot: pr() * 360 });
    }
    const runner = opt.runner === false ? null : makeRunner(box, opt.runnerClass);
    let season = 'snow', lastDoy = -1;

    return {
      box, runner,
      scroll(bg) { for (const L of layers) L.track.style.transform = `translateX(${(-frac(bg * 0.22 * L.k) * 50).toFixed(3)}%)`; },
      particles(snow, bg, ps = 'snow') {
        if (ps !== season) { season = ps; pBox.className = 'rw-particles season-' + ps; }
        const W = frame.clientWidth, H = frame.clientHeight;
        const fall = ps === 'rain' ? 1.6 : ps === 'snow' ? 0.35 : 0.28;
        for (const o of P) {
          const y = frac(o.y + snow * fall * o.v) * 1.08 - 0.04;
          const x = frac(o.x - bg * 0.05 * o.v + Math.sin(snow * 3 + o.w) * 0.012);
          const rot = ps === 'rain' ? 12 : o.rot + snow * 160 * o.v;
          o.d.style.transform = `translate(${(x * W).toFixed(1)}px,${(y * H).toFixed(1)}px) rotate(${rot.toFixed(0)}deg) scale(${o.s.toFixed(2)})`;
        }
      },
      palette(doy) {
        if (doy === lastDoy) return; lastDoy = doy;
        let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= doy) i++;
        const [d0, a] = KEYS[i], [d1, b] = KEYS[i + 1];
        const t = d1 === d0 ? 0 : clamp((doy - d0) / (d1 - d0));
        for (const k in PAL.winter) {
          const c0 = hex(PAL[a][k]), c1 = hex(PAL[b][k]);
          frame.style.setProperty('--' + k, toHex(c0.map((v, j) => lerp(v, c1[j], t))));
        }
      },
    };
  }

  window.Scene = { mount, makeRunner, rng, clamp, frac, lerp,
    smooth: (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); },
    hash: (a, b) => frac(Math.sin(a * 127.1 + b * 311.7) * 43758.5453) };
})();
