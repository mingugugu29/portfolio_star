/* 마지막 정거장: 북극성 프로필. 소개글은 아래 About 마크업에서 그대로 가져온다 */
PF.polaris = [500, 40];

PF.createProfile = () => {
  const { el } = PF;
  const about = document.querySelector('.about');
  const slide = el('article', 'slide profile');
  slide.setAttribute('aria-label', '프로필');

  const copy = el('div', 'slide-copy');
  let step = 0;
  const add = node => {
    node.classList.add('anim');
    node.style.setProperty('--i', step++);
    copy.append(node);
    return node;
  };
  add(el('div', 'slide-index', '★ NORTH STAR · PROFILE'));
  const title = add(el('h2'));
  title.innerHTML = about.querySelector('h2').innerHTML;
  add(el('h3', '', about.querySelector('h3').textContent));
  about.querySelectorAll('p').forEach(p => add(el('p', '', p.textContent)));
  const values = add(el('div', 'values'));
  about.querySelectorAll('.pill').forEach(pill => values.append(el('span', 'pill', pill.textContent)));
  const actions = add(el('div', 'slide-actions'));
  const contact = el('a', 'more-btn', '연락하기');
  contact.href = '#contact';
  actions.append(contact);

  /* 오른쪽: 북극성과 그 둘레를 도는 다섯 프로젝트 */
  const visual = el('div', 'slide-visual polaris-visual');
  const orbit = el('div', 'polaris-orbit');
  PF.order.forEach((key, i) => {
    const link = el('a', 'satellite');
    link.href = `#${key}`;
    link.setAttribute('aria-label', `${PF.projects[key].title} 프로젝트로 이동`);
    link.style.setProperty('--angle', `${i * 72 - 90}deg`);
    PF.paint(link, key);
    link.append(el('span', '', PF.projects[key].title));
    orbit.append(link);
  });
  const star = PF.drawPolaris();
  visual.append(el('div', 'slide-glow'), orbit, star);

  slide.append(copy, visual);
  return slide;
};

/* 표지의 북극성도 누를 수 있게 만든다 */
PF.linkNorthStar = () => {
  const svg = document.querySelector('.constellation');
  const NS = 'http://www.w3.org/2000/svg';
  const link = document.createElementNS(NS, 'a');
  link.setAttribute('href', '#profile');
  link.setAttribute('class', 'north-link');
  link.setAttribute('aria-label', '북극성: 프로필로 이동');
  const hit = document.createElementNS(NS, 'circle');
  Object.entries({ cx: 500, cy: 40, r: 30, fill: 'transparent' }).forEach(([k, v]) => hit.setAttribute(k, v));
  const hint = document.createElementNS(NS, 'text');
  Object.entries({ x: 518, y: 45, class: 'north-label' }).forEach(([k, v]) => hint.setAttribute(k, v));
  hint.textContent = 'ABOUT ME';
  link.append(hit, ...svg.querySelectorAll('.north-star, .north-cross, .north-label'), hint);
  svg.append(link);
};
