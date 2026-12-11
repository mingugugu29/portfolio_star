/* 프로젝트 순서, 색, 별 좌표, 공통 도우미 */
window.PF = window.PF || {};
PF.order = ['woori', 'olive', 'bodylog', 'gurumi', 'nuvi'];
PF.theme = {
  woori:   { color: '#d3a42b', shade: '#795d18', accent: '#ffe69c', caption: 'Together, remembered.', front: 0, back: 1 },
  olive:   { color: '#b5cd55', shade: '#50652d', accent: '#d5ef84', caption: 'Another way, today.',   front: 0, back: 1 },
  bodylog: { color: '#57a89e', shade: '#285f65', accent: '#9fe1d6', caption: 'Listen to your body.',  front: 0, back: 1 },
  gurumi:  { color: '#d79992', shade: '#754758', accent: '#ffccbc', caption: 'A route made together.', front: 0, back: 2 },
  nuvi:    { color: '#669bfa', shade: '#244e92', accent: '#b6d6ff', caption: 'A little clarity.',     front: 1, back: 2 },
};
/* 북두칠성 일곱 별과, 프로젝트가 놓인 별 번호 */
/* 북두칠성: 자루 끝(알카이드) → 미자르 → 알리오스 → 메그레즈(국자 왼쪽 위, 자루가 붙는 곳) → 페크다 → 메라크 → 두베.
   메라크→두베를 이은 선이 북극성을 가리키므로 국자 입구는 북극성 쪽(위)이고, 자루는 입구 쪽 모서리(메그레즈)에 붙는다 */
PF.stars = [[95, 285], [178, 232], [260, 212], [345, 205], [335, 310], [455, 300], [475, 185]];
PF.starOf = [1, 2, 3, 4, 6];

PF.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
PF.view = new URLSearchParams(location.search).get('view') === 'stack' ? 'stack' : 'flight';

PF.el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};
PF.paint = (node, key) => {
  const t = PF.theme[key];
  node.style.setProperty('--color', t.color);
  node.style.setProperty('--shade', t.shade);
  node.style.setProperty('--accent', t.accent);
};
PF.clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
/* 브라우저의 smooth 스크롤은 클릭 직후 멈춰 있는 환경이 있어, 직접 움직인다 */
let scrolling = 0;
const stopScroll = () => cancelAnimationFrame(scrolling);
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(type => addEventListener(type, stopScroll, { passive: true }));
PF.scrollToY = top => {
  stopScroll();
  const from = scrollY;
  const target = PF.clamp(top, 0, document.documentElement.scrollHeight - innerHeight);
  const duration = PF.clamp(Math.abs(target - from) * 0.25, 500, 1400);
  if (PF.reduced) { scrollTo({ top: target, behavior: 'instant' }); return; }
  let start = null;
  const step = now => {
    start ??= now;
    const t = PF.clamp((now - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    scrollTo({ top: from + (target - from) * eased, behavior: 'instant' });
    if (t < 1) scrolling = requestAnimationFrame(step);
  };
  scrolling = requestAnimationFrame(step);
};
