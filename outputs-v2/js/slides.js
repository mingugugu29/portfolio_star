/* 프로젝트 요약 슬라이드 만들기 */
PF.createSlide = (key, index) => {
  const { el } = PF;
  const p = PF.projects[key];
  const t = PF.theme[key];
  const slide = el('article', 'slide');
  slide.dataset.key = key;
  slide.setAttribute('aria-label', `${p.title} 프로젝트 요약`);
  PF.paint(slide, key);

  const word = el('span', 'slide-word', t.caption);
  word.setAttribute('aria-hidden', 'true');

  const copy = el('div', 'slide-copy');
  let step = 0;
  const add = node => {
    node.classList.add('anim');
    node.style.setProperty('--i', step++);
    copy.append(node);
    return node;
  };
  const head = add(el('div', 'slide-index'));
  head.append(el('b', '', PF.numberOf(key)), el('span', '', p.category));
  add(el('h3', p.title.length > 8 ? 'long' : '', p.title));
  add(el('h4', '', p.lead));
  add(el('p', 'slide-role', `${p.role} · ${p.period}`));
  const facts = add(el('dl', 'slide-facts'));
  [['문제', p.problem], ['설계 판단', p.decision]].forEach(([term, body]) => {
    const row = el('div');
    row.append(el('dt', '', term), el('dd', '', body));
    facts.append(row);
  });
  add(el('p', 'slide-result', p.evidence));
  const actions = add(el('div', 'slide-actions'));
  const button = el('button', 'more-btn', '자세히 보기');
  button.type = 'button';
  button.setAttribute('aria-label', `${p.title} 자세히 보기`);
  const flow = el('div', 'slide-flow');
  p.flow.forEach(item => flow.append(el('span', '', item)));
  actions.append(button, flow);

  const visual = el('div', 'slide-visual');
  const phones = el('div', 'phones');
  /* 가로 화면(데스크톱 시안)은 한 장만 크게, 세로 화면은 두 장을 겹쳐 놓는다 */
  const shots = t.wide ? [['front wide', t.front]] : [['back', t.back], ['front', t.front]];
  shots.forEach(([side, at]) => {
    const [file, alt] = p.images[at];
    const device = el('div', `device ${side}`);
    const [width, height] = p.imageSizes[file];
    device.style.aspectRatio = `${width} / ${height}`;
    const image = el('img');
    image.src = `assets/${file}`;
    image.alt = alt;
    image.width = width;
    image.height = height;
    device.append(image);
    phones.append(device);
  });
  const caption = el('span', 'slide-caption', t.caption);
  visual.append(el('div', 'slide-glow'), el('div', 'slide-ring'), phones, caption);

  slide.append(word, copy, visual);

  const open = () => PF.openDetail(key, phones.querySelector('.front'));
  button.addEventListener('click', open);
  visual.addEventListener('click', open);

  if (!PF.reduced) {
    slide.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      phones.style.setProperty('--ry', `${(event.clientX / innerWidth - 0.5) * 16}deg`);
      phones.style.setProperty('--rx', `${(0.5 - event.clientY / innerHeight) * 10}deg`);
    });
  }
  return slide;
};
