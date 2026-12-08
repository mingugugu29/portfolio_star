/* 표지 인트로: 첫 방문에만 재생하고, 이후에는 완성 화면. 아래 섹션 등장도 여기서 */
PF.hero = () => {
  const DURATION = 6.5, SEEN = 'cover-seen';
  const hero = document.querySelector('.hero');
  const painter = PF.coverRenderer(hero.querySelector('canvas'));
  const north = hero.querySelector('.cover-north');
  const replay = hero.querySelector('.cover-replay');
  const explore = hero.querySelector('.cover-explore');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);
  const fixed = params.has('t') ? PF.clamp(Number(params.get('t')) / DURATION || 0) : null;
  const aim = { x: 0, y: 0 }, drift = { x: 0, y: 0 };
  /* 저장소를 못 쓰는 환경에서는 매번 재생한다 */
  const seen = () => { try { return localStorage.getItem(SEEN) === '1'; } catch { return false; } };
  const remember = () => { try { localStorage.setItem(SEEN, '1'); } catch {} };
  let progress = 1, last = null, frameId = 0, visible = true;

  const draw = (now = 0) => {
    painter.render(progress, now, drift);
    [0.72, 0.76, 0.84, 0.88].forEach((from, i) => hero.style.setProperty(`--o${i + 1}`, PF.clamp((progress - from) / 0.12)));
    const done = progress >= 1;
    hero.classList.toggle('intro-done', done);
    replay.hidden = !done || preference.matches || fixed !== null;
    /* 아직 보이지 않는 링크에는 키보드 포커스도 가지 않게 한다 */
    north.inert = explore.inert = !done;
    PF.intro = progress;
  };
  const stop = () => { cancelAnimationFrame(frameId); frameId = 0; last = null; };
  const frame = now => {
    if (last !== null && progress < 1) {
      /* 다른 탭에 다녀와도 모션이 건너뛰지 않게 한 프레임의 시간을 제한한다 */
      progress = PF.clamp(progress + Math.min(now - last, 50) / 1000 / DURATION);
      if (progress >= 1) remember();
    }
    last = now;
    drift.x += (aim.x - drift.x) * 0.05;
    drift.y += (aim.y - drift.y) * 0.05;
    draw(now);
    frameId = requestAnimationFrame(frame);
  };
  /* 표지가 보이고 움직여도 되는 때에만 프레임을 돌린다 */
  const run = () => {
    if (!visible || preference.matches || fixed !== null) stop();
    else if (!frameId) frameId = requestAnimationFrame(frame);
  };
  const finish = () => {
    if (progress >= 1 || fixed !== null) return;
    progress = 1;
    remember();
    draw();
  };

  /* 표지가 프로젝트 접근을 막지 않도록: 클릭·스크롤·Esc 로 바로 완성 */
  addEventListener('click', event => { if (!event.target.closest('.cover-replay')) finish(); });
  addEventListener('wheel', finish, { passive: true });
  addEventListener('touchmove', finish, { passive: true });
  addEventListener('scroll', () => { if (scrollY > 40) finish(); }, { passive: true });
  addEventListener('keydown', event => { if (event.key === 'Escape') finish(); });
  replay.addEventListener('click', () => {
    progress = 0;
    last = null;
    draw();
  });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || preference.matches) return;
    aim.x = 0.5 - event.clientX / innerWidth;
    aim.y = 0.5 - event.clientY / innerHeight;
  });
  preference.addEventListener('change', () => {
    if (preference.matches) {
      progress = 1;
      aim.x = aim.y = drift.x = drift.y = 0;
    }
    draw();
    run();
  });
  new ResizeObserver(() => {
    painter.resize();
    north.style.top = `${painter.northTop()}px`;
    draw();
  }).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(hero);

  /* 모션 줄이기가 가장 우선: 항상 완성 화면 */
  if (preference.matches) progress = 1;
  else if (fixed !== null) progress = fixed;
  else if (!seen() && !location.hash && scrollY < 40) progress = 0;
  painter.resize();
  north.style.top = `${painter.northTop()}px`;
  draw();
  run();

  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('.about, .lab, .contact').forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
  });
};
