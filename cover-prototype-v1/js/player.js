/* 재생, 건너뛰기, 재방문 생략, 미리보기 버튼 */
(() => {
  const END = 6.5, SEEN = 'cover-seen';
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fixed = params.has('t') ? Number(params.get('t')) : null;
  const copy = document.querySelector('.copy');
  const skip = document.querySelector('.skip');
  const replay = document.querySelector('.replay');
  const stages = [...document.querySelectorAll('[data-count]')];
  const clamp = v => Math.min(1, Math.max(0, v));
  let started = null, done = false;

  /* 저장소를 못 쓰는 환경에서는 매번 재생한다 */
  const seen = () => { try { return localStorage.getItem(SEEN) === '1'; } catch { return false; } };
  const remember = () => { try { localStorage.setItem(SEEN, '1'); } catch {} };

  const draw = (t, now) => {
    Cover.time = t;
    Cover.render(t, now);
    [5, 5.25, 5.55].forEach((from, i) => copy.style.setProperty(`--o${i + 1}`, clamp((t - from) / 0.7)));
  };
  const finish = () => {
    if (done) return;
    done = true;
    skip.hidden = true;
    remember();
  };
  const frame = now => {
    started ??= now;
    if (!done && (now - started) / 1000 >= END) finish();
    draw(fixed ?? (done ? END : (now - started) / 1000), now);
    if (!reduced && fixed === null) requestAnimationFrame(frame);
  };
  const play = () => {
    started = null;
    done = false;
    skip.hidden = false;
    if (reduced) { finish(); draw(END, 0); }
  };
  const choose = count => {
    Cover.setSky(count);
    stages.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.count) === count));
    const names = Cover.projects.map(p => p.name).join(', ');
    document.querySelector('#summary').textContent = `북극성을 중심으로 이어진 프로젝트 ${count}개의 별자리 지도. ${names}`;
  };

  Cover.resize();
  choose(Number(params.get('n')) || Cover.projects.length);
  replay.hidden = reduced;
  if (fixed !== null || reduced || (seen() && !params.has('play'))) finish();
  else skip.hidden = false;
  if (reduced) draw(END, 0);
  else requestAnimationFrame(frame);

  const jump = () => { finish(); if (reduced || fixed !== null) draw(fixed ?? END, 0); };
  skip.addEventListener('click', jump);
  document.querySelector('#sky').addEventListener('click', jump);
  addEventListener('wheel', jump, { passive: true });
  addEventListener('touchmove', jump, { passive: true });
  addEventListener('keydown', event => { if (event.key === 'Escape') jump(); });
  replay.addEventListener('click', () => { if (fixed === null) play(); });
  stages.forEach(b => b.addEventListener('click', () => {
    choose(Number(b.dataset.count));
    if (fixed === null) play(); else draw(fixed, 0);
  }));
  addEventListener('resize', () => {
    Cover.resize();
    if (reduced || fixed !== null) draw(fixed ?? END, 0);
  });
})();
