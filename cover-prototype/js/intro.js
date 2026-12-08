/* 페이지가 열리면 표지가 스스로 펼쳐지고, 그 뒤에도 별빛과 마우스 시차로 살아 있다 */
(() => {
  const DURATION = 6.5;
  const params = new URLSearchParams(location.search);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fixed = params.has('t') ? Number(params.get('t')) / DURATION || 0 : null;
  const cover = document.querySelector('.cover');
  const clamp = v => Math.min(1, Math.max(0, v));
  const aim = { x: 0, y: 0 }, drift = { x: 0, y: 0 };
  let progress = reduced ? 1 : clamp(fixed ?? 0), last = null;

  const draw = (now = 0) => {
    Cover.progress = progress;
    Cover.render(progress, now, drift);
    [0.72, 0.76, 0.84, 0.88].forEach((from, i) => cover.style.setProperty(`--o${i + 1}`, clamp((progress - from) / 0.12)));
  };
  const frame = now => {
    /* 다른 탭에 다녀와도 처음 모션이 건너뛰지 않게 한 프레임의 시간을 제한한다 */
    if (last !== null && fixed === null) progress = clamp(progress + Math.min(now - last, 50) / 1000 / DURATION);
    last = now;
    drift.x += (aim.x - drift.x) * 0.05;
    drift.y += (aim.y - drift.y) * 0.05;
    draw(now);
    requestAnimationFrame(frame);
  };

  /* 기다리지 않아도 되도록: 클릭·스크롤·Esc 로 완성 화면 */
  const skip = () => { if (fixed === null) { progress = 1; draw(); } };
  addEventListener('click', skip);
  addEventListener('wheel', skip, { passive: true });
  addEventListener('touchmove', skip, { passive: true });
  addEventListener('keydown', event => { if (event.key === 'Escape') skip(); });
  if (!reduced) {
    addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      aim.x = 0.5 - event.clientX / innerWidth;
      aim.y = 0.5 - event.clientY / innerHeight;
    });
  }
  new ResizeObserver(() => { Cover.resize(); draw(); }).observe(cover);

  Cover.resize();
  draw();
  if (!reduced) requestAnimationFrame(frame);
})();
