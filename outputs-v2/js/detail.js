/* 자세히 보기: 누른 목업에서 화면 전체로 펼쳐진다. 뒤로 가기·Esc로 닫힘 */
(() => {
  const { el } = PF;
  const dialog = document.querySelector('#detail');
  /* 상세를 닫을 때 브라우저가 예전 스크롤 위치로 되돌리지 않게 한다 */
  history.scrollRestoration = 'manual';
  let origin = null, observer = null, closing = null;

  const build = key => {
    const p = PF.projects[key];
    observer?.disconnect();
    observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }), { root: dialog, threshold: 0.05 });
    const rise = (node, delay = 0) => {
      node.classList.add('rise');
      node.style.setProperty('--delay', `${delay}s`);
      observer.observe(node);
      return node;
    };
    PF.paint(dialog, key);
    dialog.dataset.key = key;

    const close = el('button', 'detail-close', '닫기 ✕');
    close.type = 'button';
    close.addEventListener('click', () => dismiss());

    const hero = el('div', 'detail-hero');
    hero.append(rise(el('span', 'eyebrow', p.category), 0.15));
    const title = rise(el('h2', '', p.title), 0.22);
    title.id = 'detail-title';
    hero.append(title, rise(el('h3', '', p.lead), 0.3), rise(el('p', '', p.desc), 0.36), rise(el('p', 'detail-meta', `${p.role} · ${p.period}`), 0.42));
    if (p.logo) {
      const logo = el('img', 'detail-logo');
      logo.src = `assets/${p.logo}`;
      logo.alt = `${p.title} 앱 아이콘`;
      hero.append(rise(logo, 0.46));
    }

    const keys = el('div', 'detail-key');
    [['문제', p.problem], ['설계 판단', p.decision], ['결과와 범위', p.evidence, p.limit]].forEach(([name, body, note], i) => {
      const card = el('article');
      card.append(el('b', '', name), el('p', '', body));
      if (note) card.append(el('small', '', note));
      keys.append(rise(card, i * 0.12));
    });

    const gallery = el('div', 'detail-gallery');
    p.images.forEach(([file, alt], i) => {
      const figure = el('figure');
      const image = el('img');
      image.src = `assets/${file}`;
      image.alt = alt;
      [image.width, image.height] = p.imageSizes[file];
      figure.append(image, el('figcaption', '', alt));
      gallery.append(rise(figure, i * 0.14));
    });

    const sections = el('div', 'detail-sections');
    p.sections.forEach(([heading, body]) => {
      const section = el('section');
      section.append(el('h3', '', heading), el('p', '', body));
      sections.append(rise(section));
    });

    const foot = el('div', 'detail-foot');
    const links = el('div', 'detail-links');
    [[p.source, 'Figma 프로젝트 원본'], ...(p.demo ? [[p.demo, '구르미 웹앱 열기']] : [])].forEach(([url, label]) => {
      const link = el('a', '', label);
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      links.append(link);
    });
    const nextKey = PF.order[(PF.order.indexOf(key) + 1) % PF.order.length];
    const next = el('button', 'detail-next', `다음 별: ${PF.projects[nextKey].title} →`);
    next.type = 'button';
    next.addEventListener('click', () => {
      history.replaceState({ detail: nextKey, depth: history.state?.depth || 1 }, '', `#detail-${nextKey}`);
      origin = null;
      build(nextKey);
      const heading = dialog.querySelector('#detail-title');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      PF.current.goTo(nextKey);
      if (!PF.reduced) dialog.animate([{ opacity: 0 }, { opacity: 1 }], 450);
    });
    foot.append(links, el('small', '', 'Figma 포트폴리오 기재 내용 기준 · 원자료 및 배포 상태를 별도로 재검증한 결과는 아닙니다.'), next);

    dialog.replaceChildren(close, hero, keys, gallery, sections, foot);
    dialog.scrollTop = 0;
  };

  const clipFrom = node => {
    const r = node?.getBoundingClientRect();
    const w = document.documentElement.clientWidth, h = innerHeight;
    if (!r || !r.width) return 'inset(45% 45% 45% 45% round 40px)';
    const px = v => `${Math.max(0, v)}px`;
    return `inset(${px(r.top)} ${px(w - r.right)} ${px(h - r.bottom)} ${px(r.left)} round 30px)`;
  };
  const full = 'inset(0px 0px 0px 0px round 0px)';

  const show = (key, from) => {
    if (dialog.open) return;
    origin = from;
    build(key);
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!PF.reduced) {
      dialog.animate([{ clipPath: clipFrom(origin) }, { clipPath: full }], { duration: 750, easing: 'cubic-bezier(.75,0,.2,1)' });
    }
  };
  const hide = () => {
    if (!dialog.open || closing) return;
    if (PF.reduced) { dialog.close(); return; }
    const animation = dialog.animate([{ clipPath: full, opacity: 1 }, { clipPath: clipFrom(origin), opacity: 0.2 }], { duration: 520, easing: 'cubic-bezier(.75,0,.2,1)', fill: 'forwards' });
    closing = animation;
    const finish = () => {
      if (closing !== animation) return; /* 닫는 도중 다시 열렸으면 무시 */
      closing = null;
      dialog.close();
      animation.cancel();
    };
    animation.onfinish = finish;
    setTimeout(finish, 800); /* 탭이 가려져 애니메이션이 멈춰도 닫히도록 */
  };

  /* 닫기: 상세에서 쌓인 기록만큼 되돌아간다 */
  const dismiss = () => history.go(-(history.state?.depth || 1));
  let depth = 0;
  /* 닫히는 중에 다시 상세로 이동하면 닫기를 취소한다 */
  const keepOpen = () => {
    closing?.cancel();
    closing = null;
  };
  PF.openDetail = (key, from) => {
    keepOpen();
    PF.returnURL = location.href;
    depth = 1;
    history.pushState({ detail: key, depth }, '', `#detail-${key}`);
    show(key, from);
  };
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(); });
  addEventListener('popstate', () => {
    const typed = location.hash.startsWith('#detail-') ? location.hash.slice(8) : '';
    const key = history.state?.detail || typed;
    if (!PF.order.includes(key)) { depth = 0; hide(); return; }
    /* 주소를 직접 바꾼 경우에는 기록에 깊이를 적어 둔다 */
    depth = history.state?.depth || (dialog.open ? depth + 1 : 1);
    keepOpen();
    if (!history.state) history.replaceState({ detail: key, depth }, '');
    if (!dialog.open) show(key, null);
    else if (dialog.dataset.key !== key) { origin = null; build(key); PF.current.goTo(key); }
  });
  /* 상세 주소로 바로 들어온 경우: 닫기가 목록으로 돌아가도록 기록을 하나 만든다 */
  PF.openFromHash = () => {
    const key = location.hash.startsWith('#detail-') ? location.hash.slice(8) : '';
    if (!PF.order.includes(key)) return false;
    history.replaceState(null, '', location.pathname + location.search);
    PF.current.goTo(key);
    PF.openDetail(key, null);
    return true;
  };
})();
