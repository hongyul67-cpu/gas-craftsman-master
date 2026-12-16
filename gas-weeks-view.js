'use strict';
/* 주차 설명·시범 장과 주차 확인 연습을 수업 화면에 잇는다. gas-weeks.js 다음, 수업 안쪽 슬라이드 스크립트보다 먼저 실행된다.
   - 기존 장(「2차시 · 3~4주」) 뒤에 그 주들의 설명 장(없던 것만)과 시범 장(그 주 유인물의 받는 자료 + 예제)을 끼운다.
   - 기존 장의 머리표는 「3주(다음 주까지) · 2차시」처럼 주를 앞으로 옮겨 바꿔 이동 띠의 ?w=N 이 그 주 첫 장을 찾게 한다.
   - #practice 에 주마다 두 문항. 한 번 고르면 바로 채점하고 다시 고를 수 없다.
   - 슬라이드 아래에 지금 보는 주의 유인물·연습·보충지·파일 과제 단추. */
(() => {
  const W = window.gasWeeks;
  if (!W) return;
  const MOD = W.mods[location.pathname.split('/').pop() || ''];
  if (!MOD) return;
  const [m, a, b] = MOD, pad = w => String(w).padStart(2, '0');
  const box = document.getElementById('slides');
  if (!box) return;
  const range = t => { const r = t.match(/(\d+)\s*(?:~\s*(\d+))?주/); return r ? [+r[1], +(r[2] || r[1])] : null; };

  const css = document.createElement('style');
  css.textContent = '.slide.wk figure{margin:.5rem auto}.slide.wk svg{max-width:100%;height:auto}.slide.wk table{border-collapse:collapse;width:100%!important;margin:.4rem 0}'
    + '.slide.wk td,.slide.wk th{border:1px solid #b9c4c9;padding:.2rem .4rem}.slide.wk td.hd-blank{min-width:2.5em;height:1.6em}.slide.wk .hd-two{display:grid;gap:.6rem;align-items:start}'
    + '.slide.wk .wk-ref{background:#fff;border:1px solid #c8d2d6;border-radius:.4rem;padding:.5rem;margin:.4rem 0}.slide.wk .hd-cap{font-weight:700;margin:0 0 .3rem}'
    + '.wk-links{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.7rem}.wk-links a,.wk-sheets a{font-weight:650}'
    + '#practice .wk-q{border-top:1px solid #d5dde0;padding-top:.6rem;margin-top:.6rem}#practice .wk-q.now{background:#f3f8fb}'
    + '#practice .row{display:flex;flex-wrap:wrap;gap:.4rem;margin:.3rem 0}#practice button.ok{background:#e3f4e6;border-color:#2f7d3b;color:#1d5527;opacity:1}'
    + '#practice button.no{background:#fbe7e5;border-color:#b3392f;color:#8a241c;opacity:1}'
    + '.slide.wk .wk-ref,.slide.wk .wk-ex{overflow-x:auto}.slide.wk td,.slide.wk th{word-break:keep-all}'
    + '@media(max-width:820px){.slide.wk .hd-two{grid-template-columns:1fr!important}.slide.wk figure{width:auto!important}.slide.wk table{font-size:.86em}.slide.wk td,.slide.wk th{padding:.15rem .25rem}}'
    + '.wk-swipe{display:none}@media screen and (max-width:760px){.slide.wk .wk-swipe.on{display:block;margin:.2rem 0;font-size:.85rem;color:#4a5f68}'
    + '.slide.wk .wk-wide.wk-over{overflow-x:auto;padding-bottom:.3rem}.slide.wk .wk-wide.wk-over svg{width:var(--ww);max-width:none}}'
    + '@media print{#practice,.wk-links,.wk-sheets{display:none!important}}';
  document.head.append(css);

  /* A4 폭으로 그린 그림은 폰 폭에 맞추면 글자가 6px 안팎이 된다 → 폰에서는 읽을 크기로 두고, 자리보다 넓으면 그림만 옆으로 밀어 본다 */
  const wideFigs = s => s.querySelectorAll('figure').forEach(f => {
    const g = f.querySelector('svg'), vb = g && g.viewBox.baseVal.width; if (!g || vb < 400) return;
    const w = Math.round(vb * .914); f.classList.add('wk-wide'); f.style.setProperty('--ww', w + 'px');
    const p = document.createElement('p'); p.className = 'wk-swipe'; p.textContent = '↔ 그림을 옆으로 밀어 끝까지 보세요.'; f.before(p);
    new ResizeObserver(() => { if (f.clientWidth) { const o = f.clientWidth < w - 1; f.classList.toggle('wk-over', o); p.classList.toggle('on', o); } }).observe(f);
  });
  const mk = (week, kind, x) => {
    const s = document.createElement('article'); s.className = 'slide wk'; s.hidden = true;
    const small = document.createElement('small'); small.textContent = x.h.split(' · ')[0] + (kind === 'demo' ? '' : ' · 설명');
    const h = document.createElement('h3'); h.textContent = x.h.split(' · ').slice(1).join(' · ');
    s.append(small, h); s.insertAdjacentHTML('beforeend', x.html); wideFigs(s); s.dataset.week = week;
    return s;
  };
  const orig = Array.from(box.querySelectorAll('article.slide'));
  orig.forEach(s => {
    const sm = s.querySelector('small'); if (!sm) return;
    const r = range(sm.textContent); if (!r) return;
    s.dataset.week = r[0];
    /* 「3차시 · 3~4주」 → 「3주(다음 주까지) · 3차시」: 주를 앞에 두어 새 장(「4주 · 설명」)과 같은 꼴로 */
    const wk = r[1] > r[0] ? r[0] + '주(다음 주까지)' : r[0] + '주';
    const rest = sm.textContent.replace(/\s*·?\s*\d+\s*(?:~\s*\d+\s*)?주\s*·?\s*/, ' ').trim();
    sm.textContent = rest ? wk + ' · ' + rest : wk;
    let at = s;
    for (let w = Math.max(r[0], a); w <= Math.min(r[1], b); w++) {
      if (w > r[0] && W.extra[w]) { const e = mk(w, 'extra', W.extra[w]); at.after(e); at = e; }
      if (W.demo[w]) { const d = mk(w, 'demo', W.demo[w]); at.after(d); at = d; }
    }
  });

  /* 이번 주 자료 단추 */
  const strip = document.createElement('nav'); strip.className = 'wk-links'; strip.setAttribute('aria-label', '이번 주 자료');
  (box.querySelector('.controls') || box.lastElementChild).after(strip);

  /* 주차 확인 연습 */
  const weeks = []; for (let w = a; w <= b; w++) weeks.push(w);
  const sec = document.createElement('section'); sec.id = 'practice';
  sec.innerHTML = '<h2>주차별 확인 연습</h2><p>주마다 두 문항입니다. 한 번 고르면 바로 채점되고 다시 고를 수 없습니다. 틀린 문항은 해설을 읽고 그 주 유인물로 돌아가세요.</p><div class="wk-list"></div>';
  const list = sec.querySelector('.wk-list'), groups = {};
  for (const w of weeks) {
    const g = document.createElement('div'); g.className = 'wk-q'; groups[w] = g;
    const h = document.createElement('h3'); h.textContent = w + '주 확인 연습'; g.append(h);
    const go = document.createElement('p');
    go.innerHTML = `<a href="handout/w${pad(w)}.html">${w}주 유인물</a> · <a href="handout/m${m}-plus.html">보충지 ${m}</a>`; g.append(go);
    (W.practice[w] || []).forEach((p, i) => {
      const item = document.createElement('div');
      const q = document.createElement('p'), qb = document.createElement('b'); qb.textContent = (i + 1) + '. ' + p.q; q.append(qb); item.append(q);
      const row = document.createElement('div'); row.className = 'row'; item.append(row);
      const out = document.createElement('p'); out.setAttribute('role', 'status');
      p.o.forEach((o, k) => {
        const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = o;
        btn.onclick = () => {
          row.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === p.k) x.classList.add('ok'); });
          if (k !== p.k) btn.classList.add('no');
          out.textContent = (k === p.k ? '맞았습니다. ' : '아쉬워요. 정답은 「' + p.o[p.k] + '」. ') + p.why;
        };
        row.append(btn);
      });
      item.append(out); g.append(item);
    });
    list.append(g);
  }
  (document.getElementById('worksheet') || box).before(sec);
  const nav = document.querySelector('main > header nav');
  if (nav) {
    const pr = document.createElement('a'); pr.href = '#practice'; pr.textContent = '주차 확인 연습'; nav.append(pr);
    const hw = document.createElement('p'); hw.className = 'wk-sheets';
    hw.innerHTML = '주차 유인물(A4) ' + weeks.map(w => `<a href="handout/w${pad(w)}.html">${w}주</a>`).join(' · ') + ` · <a href="handout/m${m}-plus.html">보충지 ${m}</a>`;
    nav.after(hw);
  }

  function setWeek(w) {
    strip.innerHTML = `<a href="handout/w${pad(w)}.html">${w}주 유인물</a><a href="#practice">${w}주 확인 연습</a><a href="handout/m${m}-plus.html">보충지 ${m}</a><a href="#assignment">파일 과제</a>`;
    for (const k in groups) groups[k].classList.toggle('now', +k === w);
    if (groups[w] && list.firstElementChild !== groups[w]) list.prepend(groups[w]);
  }
  function sync() {
    const v = Array.from(box.querySelectorAll('article.slide')).find(s => !s.hidden);
    const w = v && +v.dataset.week;
    if (w) setWeek(Math.min(Math.max(w, a), b));
  }
  const pos = document.getElementById('position');
  if (pos) new MutationObserver(sync).observe(pos, {childList: true, characterData: true, subtree: true});
  const qw = parseInt(new URLSearchParams(location.search).get('w'), 10);
  setWeek(qw >= a && qw <= b ? qw : a);


  function addFilmPlayback(container) {
    if (!container) return;
    for (const [index, video] of [...container.querySelectorAll('video')].entries()) {
      const figure = video.closest('figure');
      if (!figure || figure.querySelector('.gas-film-play')) continue;
      const button = document.createElement('button'), state = document.createElement('span');
      const name = '영상 ' + String.fromCharCode(65 + index);
      button.type = 'button'; button.className = 'gas-film-play'; button.textContent = name + ' 처음부터 재생';
      state.setAttribute('role','status');
      button.onclick = async () => {
        try {
          video.currentTime = 0;
          await video.play();
          state.textContent = name + ' 재생 중';
        } catch (error) {
          state.textContent = '영상을 열 수 없습니다. 아래 장면 기록에서 같은 시각을 확인하세요.';
        }
      };
      video.after(button, state);
    }
  }

  // 교사가 보는 원자료와 학생이 기록할 근거를 같은 장에 둔다.
  const stages = [...box.querySelectorAll('article.slide')];
  const evidence = [...document.querySelectorAll('#worksheet .evidence')];
  const model = document.querySelector('#worksheet .model');
  const cardFor = week => evidence.find(card => {
    const span = range(card.querySelector('b')?.textContent || '');
    return span && week >= span[0] && week <= span[1];
  });
  for (const [index, stage] of stages.entries()) {
    const week = +stage.dataset.week;
    if (!week) continue;
    const heading = stage.querySelector('h3');
    let prompt = [...stage.querySelectorAll(':scope > p b, .prompt')].at(-1);
    if (!prompt) {
      prompt = document.createElement('p');
      prompt.textContent = '시범에서 읽은 자료 한 항목과 그 항목이 있는 위치를 짝에게 말해 보세요.';
      stage.append(prompt);
    }
    prompt.classList.add('prompt');
    if (!stage.classList.contains('wk') && model) {
      const panel = document.createElement('aside');
      panel.className = 'gas-stage-evidence';
      const sample = model.cloneNode(true);
      sample.querySelectorAll('button,[role="status"]').forEach(node => node.remove());
      addFilmPlayback(sample);
      panel.append(sample);
      const card = cardFor(week);
      if (card) {
        const copy = card.cloneNode(true);
        copy.removeAttribute('id'); copy.hidden = false; panel.append(copy);
      }
      // 사진 대신 제공되는 장면 기록을 인쇄할 때도 그 시각을 읽을 수 있다.
      if (sample.querySelector('video') && week !== 12 && week < 16) {
        const first = cardFor(12);
        if (first) { const copy=first.cloneNode(true);copy.removeAttribute('id');copy.hidden=false;panel.append(copy); }
      }
      stage.append(panel);
    }
  }
  const checks = [
  [
    "명판 번호가 보여도 내용물은 알 수 있을까요?",
    "알 수 없습니다. A에서 읽은 T-04는 모형의 식별 번호입니다. 내용물과 용량 칸은 가려져 있어 각각 확인할 수 없다고 기록합니다."
  ],
  [
    "그림에서 ③과 ④의 역할이 다른 이유를 모양에서 찾아볼까요?",
    "③은 ①에서 ⑤까지 이어진 선이라 이송을 맡는 배관입니다. ④는 배관에 달린 눈금 원판이라 값을 읽는 압력계입니다."
  ],
  [
    "어떤 확대 자료가 있어야 문자를 확인할 수 있을까요?",
    "A의 명판 전체가 선명하게 보이는 확대 사진이 필요합니다. 식별 번호와 함께 내용물·용량의 항목 이름과 값, 단위까지 보여야 합니다."
  ],
  [
    "T-31의 명판에서 20 옆에 붙은 단위는 무엇이며 어느 칸에 적을까요?",
    "V 옆의 20 L입니다. L는 부피의 단위이므로 내용적 칸에 20 L로 적습니다. 내용물 이름은 별도 칸에서 읽습니다."
  ],
  [
    "사진에서 눈금 단위가 안 보이면 어떤 표현이 적절할까요?",
    "‘사진에서 C의 단위를 확인할 수 없음’이라고 적습니다. 10시 5분의 12 kPa는 C의 보조 기록에서 읽은 값으로 구분하고 A의 값으로 옮기지 않습니다."
  ],
  [
    "10시 5분 P1의 기록을 절대압력으로 바꾸면 몇 kPa인가요?",
    "701.3 kPa입니다. 같은 시각 P1의 게이지압력 600 kPa에 표에서 정한 대기압 101.3 kPa를 더합니다. P2의 값은 다른 구간의 기록입니다."
  ],
  [
    "부분 글자만으로 종류와 대상이 정해지나요?",
    "‘…지’만으로는 정할 수 없습니다. 이전 장면의 B 옆에 적힌 ‘금지’와 대상 행동은 그때의 기록입니다. 현재 표지의 전체 문구를 따로 확인합니다."
  ],
  [
    "표지 가에서 금지를 뜻하는 모양과 금지하는 대상을 각각 찾아볼까요?",
    "원과 사선은 금지라는 종류를 나타냅니다. ‘화기 엄금’ 문구를 함께 읽어야 불씨나 불꽃을 가져오는 행동이 대상임을 알 수 있습니다."
  ],
  [
    "같은 위치의 이전 사진과 현재 사진을 구별할 단서는 무엇인가요?",
    "두 사진의 촬영 시각이나 순서를 먼저 보고 같은 B 위치를 비교합니다. 앞 사진은 문구가 모두 보이고 다음 사진은 ‘…지’만 보입니다."
  ],
  [
    "오늘 사진 S-1에서 ‘화기’ 두 글자를 관찰한 사실로 적을 수 있을까요?",
    "적을 수 없습니다. S-1에는 원 테두리 일부와 ‘…엄금’만 보입니다. ‘화기’는 지난주 S-0에서 읽었으므로 오늘 사진의 가려진 부분과 구분합니다."
  ],
  [
    "두 사진에 같은 모양 계기가 있으면 값을 바꾸어 써도 될까요?",
    "바꾸어 적으면 안 됩니다. T-09의 C 위치는 보여도 단위가 읽히지 않습니다. T-04 기록을 복사하지 말고 T-09의 C 눈금 확대 사진을 요청합니다."
  ],
  [
    "T-41과 T-42에서 구분되는 항목과 아직 비교할 수 없는 항목은 무엇인가요?",
    "식별 번호는 T-41과 T-42로 다릅니다. T-42의 B 표지는 가려져 있고 C 계기 단위도 보이지 않으므로 T-41과 같은지 비교할 수 없습니다."
  ]
];
  for (const [i, stage] of stages.entries()) {
    const [question, reason] = checks[i];
    const label = stage.querySelector('.prompt');
    const row = label.closest('p') || label;
    const review = document.createElement('section');
    review.className = 'lesson-recap';
    review.innerHTML = '<details><summary>같이 복습하자</summary><p class="prompt"></p><details><summary>근거 보기</summary><p></p></details></details>';
    review.querySelector('.prompt').textContent = question;
    review.querySelector('details details p').textContent = reason;
    row.remove();
    stage.append(review);
  }
  css.textContent += '.lesson-recap{border:1px solid #8dc8bd;border-radius:.7rem;padding:.75rem 1rem;margin:1rem 0;background:#f3fcfa;color:#123942}.lesson-recap summary{cursor:pointer;font-weight:750;line-height:1.7;color:#005c56}.lesson-recap details details{border-top:1px solid #beded8;padding-top:.6rem}.lesson-recap p{font-size:1rem;line-height:1.65;color:#163841}.lesson-recap summary:focus-visible{outline:2px solid #08695e}';
  const params = new URLSearchParams(location.search);
  function mountStage() {
    if (!window.SlideActivity || !box.isConnected) return;
    box.querySelectorAll('article[hidden] .lesson-recap details[open]').forEach(el => { el.open = false; });
    const stage = stages.find(item => !item.hidden);
    if (!stage || stage.querySelector(':scope > .slide-activity-nav')) return;
    const idx = stages.indexOf(stage), week=+stage.dataset.week;
    const title=stage.querySelector('h3').textContent.trim(), question=stage.querySelector('.prompt').textContent.trim();
    const target = new URL(location.pathname, location.href);
    target.searchParams.set('slide', String(idx+1));target.hash='slides';
    const source=stage.classList.contains('wk') ? [stage.querySelector('.wk-ref')] : [...stage.children].filter(e=>!e.matches('h3,small,.slide-activity-nav,.wk-swipe,.lesson-recap'));
    const opened=window.SlideActivity.mount({
      title, source, questions:[question,'원자료에서 짝이 다시 찾을 수 있도록 행·사진 위치 또는 영상 시각을 기록하세요.'],
      items:[{label:'이 주의 짝 실습·인쇄지',url:'handout/class-w'+pad(week)+'.html'},
        {label:'원래 단원별 교재 목차',url:'https://hongyul67-cpu.github.io/gas-craftsman-master/?bp-order=1'}],
      url:target.href, key:'gas/'+location.pathname.split('/').at(-1)+'/'+(idx+1),
      anchor:stage.lastElementChild, where:'afterend',
      current:params.get('slide')===String(idx+1)
    });
    if (opened) addFilmPlayback(document.getElementById('slide-activity-record'));
  }
  function startStage() {
    const requested=Number(params.get('slide'));
    if (Number.isInteger(requested) && requested>=1 && requested<=stages.length) window.showSlide(requested-1);
    mountStage();
    if (pos && box.isConnected) new MutationObserver(mountStage).observe(pos,{childList:true,characterData:true,subtree:true});
  }
  const stageStyle=document.createElement('style');
  stageStyle.textContent='.gas-stage-evidence{margin:.75rem 0}.gas-stage-evidence img{max-width:100%;height:auto}.gas-stage-evidence video{width:min(100%,300px)}@media print{body.slide-activity-page main#slide-activity-record{display:block!important}body.slide-activity-page .gas-stage-evidence video{display:none}body.slide-activity-page .model,body.slide-activity-page .evidence{margin:2mm 0;padding:2mm}body.slide-activity-page .gas-stage-evidence img{max-height:65mm;object-fit:contain}}';
  document.head.append(stageStyle);
  function attachStage() {
    if (window.SlideActivity) {startStage();return;}
    const script=document.createElement('script');
    script.src=['file:'].includes(location.protocol)||['localhost','127.0.0.1'].includes(location.hostname)?'../links/slide-activity.js':'https://hongyul67-cpu.github.io/links/slide-activity.js';
    script.onload=startStage;document.head.append(script);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attachStage,{once:true});else attachStage();
})();
