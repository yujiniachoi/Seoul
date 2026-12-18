/* 05·07 대시보드 자리에 hyu(Tableau Cloud) 대시보드를 박는다.
   주소는 index.html 의 .dash-slot data-src 에 적는다. 비어 있으면 자리 글자 그대로.
   발표 PC 브라우저가 hyu 에 로그인돼 있어야 보인다(크롬 일반창). */
(function () {
  const slots = [...document.querySelectorAll('.dash-slot[data-src]')].filter(s => s.dataset.src.trim());
  if (!slots.length) return;
  const api = document.createElement('script');
  api.type = 'module';
  api.src = 'https://prod-apnortheast-a.online.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js';
  document.head.appendChild(api);
  slots.forEach(s => {
    const v = document.createElement('tableau-viz');
    v.setAttribute('src', s.dataset.src.trim());
    v.setAttribute('toolbar', 'hidden');
    if (!s.dataset.tabs) v.setAttribute('hide-tabs', '');   // data-tabs="1" 이면 탭 보이게(여러 대시보드 넘기기)
    v.setAttribute('width', '100%');
    v.setAttribute('height', '100%');
    v.style.cssText = 'width:100%;height:100%;display:block;background:#fff';
    if (s.dataset.filter) {           // 예: data-filter="일자=2026-12-24" (첫 화면 값)
      const [f, val] = s.dataset.filter.split('=');
      const vf = document.createElement('viz-filter');
      vf.setAttribute('field', f); vf.setAttribute('value', val);
      v.appendChild(vf);
    }
    if (s.dataset.sync) {             // 예: data-sync="일자:F1_TierMap>F2_TopBar"
      // 게시본에서 슬라이더(지도 시트 필터)가 막대 시트에 안 퍼져서, 바뀔 때마다 같은 값을 막대에도 건다
      const [field, pair] = s.dataset.sync.split(':');
      const [from, to] = pair.split('>');
      v.addEventListener('filterchanged', async (e) => {
        try {
          if (e.detail.worksheet.name !== from || e.detail.fieldName !== field) return;
          const f = await e.detail.getFilterAsync();
          const dash = v.workbook.activeSheet;
          for (const t of to.split(',')) {
            const ws = (dash.worksheets || []).find(w => w.name === t);
            if (!ws) continue;
            if (f.isAllSelected) await ws.clearFilterAsync(field);
            else await ws.applyFilterAsync(field, f.appliedValues.map(x => x.value), 'replace');
          }
        } catch (err) { console.warn('[dash sync]', err); }
      });
    }
    if (s.dataset.start) {            // 예: data-start="서울 인구 급증 3D" — 처음 보여 줄 대시보드(탭)
      v.addEventListener('firstinteractive', () => {
        v.workbook.activateSheetAsync(s.dataset.start).catch(err => console.warn('[dash start]', err));
      }, { once: true });
    }
    s.innerHTML = '';
    s.style.placeItems = 'stretch'; s.style.border = 'none'; s.style.background = 'transparent';
    s.appendChild(v);
    if (s.dataset.size) {             // 예: data-size="1500x930" — 고정 크기 대시보드를 칸에 맞게 축소
      const [w, h] = s.dataset.size.split('x').map(Number);
      v.setAttribute('width', w + 'px'); v.setAttribute('height', h + 'px');
      v.style.cssText = `width:${w}px;height:${h}px;display:block;background:${s.dataset.bg || "#fff"};position:absolute;left:50%;top:50%;transform-origin:center center`;
      s.style.overflow = 'hidden';
      const fit = () => { const k = Math.min(s.clientWidth / w, s.clientHeight / h); v.style.transform = `translate(-50%,-50%) scale(${k})`; };
      fit(); addEventListener('resize', fit);
    }
  });
})();
