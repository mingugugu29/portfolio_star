/* 조립: 보기 방식 선택, 별 내비게이션, 링크 이동 */
(() => {
  const { el, order } = PF;
  document.body.classList.add(`view-${PF.view}`, PF.reduced ? 'reduced' : 'motion');
  PF.starfield();
  PF.hero();
  PF.current = PF[PF.view](document.querySelector('#work'));
  const list = document.querySelector('.project-list');
  /* 전체 프로젝트 목록도 별자리별로 나눈다 */
  order.forEach(key => {
    const group = PF.groupOf(key);
    if (group.items[0] === key) list.append(el('h3', 'project-group', `${group.name} · ${group.label}`));
    const project = PF.projects[key];
    /* 색 알약 버튼 대신, 줄 앞에 점성술 카드 한 장. 줄 전체를 누르면 상세 창 */
    const card = el('a', 'project-card');
    card.href = `#detail-${key}`;
    card.setAttribute('aria-label', `${PF.numberOf(key)} ${project.title} 전체 내용 보기`);
    PF.paint(card, key);
    const tarot = el('div', 'tarot');
    tarot.setAttribute('aria-hidden', 'true');
    tarot.append(el('span', 'tarot-num', PF.numberOf(key)), el('span', 'tarot-star', '✦'), el('span', 'tarot-name', group.key === 'dipper' ? 'URSA MAJOR' : 'CASSIOPEIA'));
    const summary = el('div', 'project-summary');
    summary.append(el('span', 'eyebrow', project.role), el('h3', '', project.title), el('p', '', project.desc), el('span', 'project-more', '전체 내용 보기 →'));
    card.addEventListener('click', event => { event.preventDefault(); PF.openDetail(key, null); });
    card.append(tarot, summary);
    list.append(card);
  });
  const flying = PF.view === 'flight';
  /* B안에는 북극성 정거장이 없으므로 프로필은 About 섹션으로 보낸다 */
  const goTo = key => {
    if (key === 'profile' && !flying) PF.scrollToY(scrollY + document.querySelector('#about').getBoundingClientRect().top);
    else PF.current.goTo(key);
  };
  const stops = flying ? [...order, 'profile'] : order;
  const name = key => key === 'profile' ? '프로필' : PF.projects[key].title;
  const resolve = hash => hash === 'about' && flying ? 'profile' : hash;
  const known = key => key === 'profile' || order.includes(key);

  const dots = document.querySelector('.dots');
  const buttons = stops.map(key => {
    const button = el('button');
    button.type = 'button';
    button.setAttribute('aria-label', `${name(key)}(으)로 이동`);
    button.append(el('span', '', name(key)), el('i'));
    button.addEventListener('click', () => goTo(key));
    dots.append(button);
    return button;
  });

  const switches = [...document.querySelectorAll('.view-switch a')];
  switches.forEach(link => {
    link.href = `?view=${link.dataset.view}`;
    link.setAttribute('aria-current', link.dataset.view === PF.view);
  });

  /* 보고 있는 프로젝트를 표시하고, 방식을 바꿔도 같은 프로젝트에서 이어 본다 */
  const sync = () => {
    const current = PF.current.current();
    dots.classList.toggle('show', current >= 0);
    buttons.forEach((button, i) => button.setAttribute('aria-current', i === current));
    const about = document.querySelector('#about').getBoundingClientRect();
    const atProfile = !flying && about.top < innerHeight * 0.5 && about.bottom > innerHeight * 0.5;
    const place = atProfile ? 'profile' : stops[current];
    switches.forEach(link => {
      link.href = `?view=${link.dataset.view}${place ? `#${place}` : ''}`;
    });
  };
  addEventListener('scroll', sync, { passive: true });
  requestAnimationFrame(sync);

  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const key = resolve(link.getAttribute('href').slice(1));
    if (!known(key)) return;
    event.preventDefault();
    goTo(key);
  });

  addEventListener('hashchange', event => {
    const fromDetail = event.oldURL.includes('#detail-');
    /* 상세 열고 닫기는 detail.js의 popstate가 맡는다 */
    if (location.hash.startsWith('#detail-')) {
      if (!fromDetail) PF.returnURL = event.oldURL;
      return;
    }
    /* 닫아서 원래 주소로 돌아온 것이면 보던 위치를 그대로 둔다 */
    if (fromDetail && event.newURL === PF.returnURL) return;
    const key = resolve(location.hash.slice(1));
    if (known(key)) goTo(key);
  });

  addEventListener('load', () => requestAnimationFrame(() => {
    if (PF.openFromHash()) return;
    const key = resolve(location.hash.slice(1));
    if (known(key)) goTo(key);
  }));
})();
