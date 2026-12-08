/* A안: 스크롤하면 카메라가 북두칠성의 다음 별로 날아간다 */
PF.flight = work => {
  const { el, clamp, stars, starOf, order } = PF;
  const NS = 'http://www.w3.org/2000/svg';
  const make = (tag, className, attrs = {}) => {
    const node = document.createElementNS(NS, tag);
    node.setAttribute('class', className);
    Object.entries(attrs).forEach(([name, value]) => node.setAttribute(name, value));
    return node;
  };

  const stage = el('div', 'flight-stage');
  const map = make('svg', 'flight-map', { 'aria-hidden': 'true' });
  const route = make('path', 'route');
  const trail = make('path', 'trail');
  const burst = make('circle', 'burst', { r: 60 });
  const burst2 = make('circle', 'burst late', { r: 90 });
  const guide = make('circle', 'guide', { r: 5 });
  const north = make('path', 'north-guide');
  map.append(route, north, trail, burst, burst2);
  const nodes = stars.map((point, i) => {
    const dot = make('circle', 'node', { r: 4 });
    const at = starOf.indexOf(i);
    const label = make('text', 'node-label');
    label.textContent = at < 0 ? '' : PF.projects[order[at]].title;
    map.append(dot, label);
    return { dot, label, project: at };
  });
  /* 북극성: 마지막 정거장 */
  const polarisDot = make('circle', 'node polaris', { r: 6 });
  const polarisLabel = make('text', 'node-label polaris');
  polarisLabel.textContent = '박민영 · NORTH STAR';
  map.append(polarisDot, polarisLabel, guide);

  /* 비행 경로: 북두칠성을 지난 뒤, 국자 끝 두 별의 연장선을 따라 북극성으로 */
  const path = [...stars, stars[5], PF.polaris];
  const stops = [...starOf, path.length - 1];
  const total = stops.length;

  const intro = el('div', 'flight-intro');
  intro.innerHTML = '<span class="eyebrow">SELECTED WORK / THE BIG DIPPER</span><h2>Guided by<br><em>curiosity.</em></h2><p>스크롤하면 별을 따라<br>다섯 개의 프로젝트를 지나 북극성에 닿습니다.</p>';
  const slides = order.map(PF.createSlide);
  const profile = PF.createProfile();
  slides.push(profile);
  stage.append(map, intro, ...slides);
  work.append(stage);

  if (PF.reduced) {
    slides.forEach(slide => slide.classList.add('is-active'));
    return {
      goTo: key => slides[key === 'profile' ? total - 1 : order.indexOf(key)].scrollIntoView(),
      current: () => -1,
    };
  }

  /* 거리 기준 별자리 경로 */
  const lengths = [0];
  for (let i = 1; i < path.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  }
  const pointAt = distance => {
    let i = 0;
    while (i < path.length - 2 && distance > lengths[i + 1]) i++;
    const f = (distance - lengths[i]) / (lengths[i + 1] - lengths[i]);
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f];
  };

  let width = 0, height = 0, introSpan = 0, span = 0, basis = 0, place = null;
  /* 지금 몇 번째 정거장의 어디쯤인지 기억해 둔다 */
  const remember = () => {
    const y = -work.getBoundingClientRect().top;
    place = y >= introSpan && y <= introSpan + span * total ? (y - introSpan) / span : null;
  };
  const layout = () => {
    const keep = place;
    const resized = width !== stage.clientWidth || Math.abs(innerHeight - basis) > 120;
    width = stage.clientWidth;
    height = stage.clientHeight;
    /* 모바일 주소창이 접히는 정도의 변화에는 구간 길이를 바꾸지 않는다 */
    if (resized) {
      basis = innerHeight;
      introSpan = basis * 0.55;
      span = basis * 1.35;
    }
    work.style.height = `${introSpan + span * total + height}px`;
    if (resized && keep !== null) {
      scrollTo({ top: scrollY + work.getBoundingClientRect().top + introSpan + span * keep, behavior: 'instant' });
    }
  };
  addEventListener('scroll', remember, { passive: true });
  addEventListener('resize', layout);
  layout();

  /* 카메라: [월드 x, 월드 y, 화면 x, 화면 y, 배율] */
  const overview = () => {
    const narrow = width <= 760;
    const k = Math.min(width / 560, height / 520) * (narrow ? 0.92 : 0.9);
    return [270, 250, width * (narrow ? 0.5 : 0.66), height * (narrow ? 0.66 : 0.52), k];
  };
  const parked = i => {
    const narrow = width <= 760;
    const [x, y] = path[stops[i]];
    const k = Math.min(width / 560, height / 520) * (narrow ? 4 : 3);
    /* 프로필 정거장은 지도의 북극성이 큰 별 한가운데에 겹치도록 맞춘다 */
    if (i === total - 1) {
      const visual = profile.querySelector('.slide-visual');
      return [x, y, visual.offsetLeft + visual.offsetWidth / 2, visual.offsetTop + visual.offsetHeight / 2, k];
    }
    return [x, y, width * (narrow ? 0.5 : 0.73), height * (narrow ? 0.3 : 0.52), k];
  };

  let camera = overview(), shown = -1, light = 0, before = 0;
  const frame = now => {
    requestAnimationFrame(frame);
    /* 화면 주사율이 달라도 같은 속도로 따라가도록 경과 시간 기준 */
    const ease = rate => 1 - Math.pow(1 - rate, Math.min(now - before, 500) / 16.7);
    const follow60 = ease(0.11), lightRate = ease(0.14);
    before = now;
    const rect = work.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) { PF.warp = 0; return; }
    const y = -rect.top;
    let index = -1, t = 0, target, distance = 0;
    if (y < introSpan) {
      target = overview();
    } else {
      const u = Math.min((y - introSpan) / span, total - 0.001);
      index = Math.floor(u);
      t = u - index;
      const travel = clamp(t / 0.45);
      const e = travel * travel * (3 - 2 * travel);
      const from = index === 0 ? overview() : parked(index - 1);
      const to = parked(index);
      const startD = index === 0 ? 0 : lengths[stops[index - 1]];
      distance = startD + (lengths[stops[index]] - startD) * e;
      const [wx, wy] = pointAt(distance);
      const mix = n => from[n] + (to[n] - from[n]) * e;
      const dip = 1 + Math.sin(Math.PI * e) * (index === 0 ? 0 : 0.9);
      const follow = index === 0 ? [from[0] + (wx - from[0]) * e, from[1] + (wy - from[1]) * e] : [wx, wy];
      target = [follow[0], follow[1], mix(2), mix(3), mix(4) / dip];
    }
    camera = camera.map((v, n) => v + (target[n] - v) * follow60);
    light += (distance - light) * lightRate;

    const [cx, cy, sx, sy, k] = camera;
    const screen = ([x, yy]) => [sx + (x - cx) * k, sy + (yy - cy) * k];
    const line = points => points.map((p, i) => `${i ? 'L' : 'M'}${screen(p).join(' ')}`).join(' ');
    route.setAttribute('d', `${line(stars)} L${screen(stars[3]).join(' ')}`);
    north.setAttribute('d', line([stars[4], PF.polaris]));
    const [nx, ny] = screen(PF.polaris);
    const home = index === total - 1;
    polarisDot.setAttribute('cx', nx);
    polarisDot.setAttribute('cy', ny);
    polarisDot.setAttribute('r', home ? 10 : 6);
    polarisLabel.setAttribute('x', nx);
    polarisLabel.setAttribute('y', ny - 18);
    polarisLabel.style.opacity = index >= 0 && t > 0.3 ? 0 : 1;
    /* 좁은 화면에서는 지도 선이 소개글을 가로지르지 않게 흐리게 */
    map.style.opacity = home && t > 0.34 && width <= 760 ? 0.22 : 1;
    const passed = path.filter((_, i) => lengths[i] < light);
    trail.setAttribute('d', light > 1 ? line([...passed, pointAt(light)]) : '');
    const [gx, gy] = screen(pointAt(light));
    guide.setAttribute('cx', gx);
    guide.setAttribute('cy', gy);
    nodes.forEach(({ dot, label, project }, i) => {
      const [px, py] = screen(stars[i]);
      dot.setAttribute('cx', px);
      dot.setAttribute('cy', py);
      dot.setAttribute('r', project === index && index >= 0 ? 8 : 4);
      label.setAttribute('x', px);
      label.setAttribute('y', py + 26);
      label.style.opacity = index >= 0 && t > 0.3 ? 0 : 1;
    });

    intro.style.opacity = clamp(1 - y / introSpan);
    intro.style.translate = `0 ${-clamp(y / introSpan) * 80}px`;
    PF.warp = index >= 0 && t < 0.45 ? Math.sin(Math.PI * t / 0.45) : 0;

    const arrived = index >= 0 && t > 0.34 && (t < 0.97 || index === total - 1) ? index : -1;
    if (arrived >= 0) {
      const [bx, by] = screen(path[stops[arrived]]);
      [burst, burst2].forEach(ring => { ring.setAttribute('cx', bx); ring.setAttribute('cy', by); });
    }
    if (arrived !== shown) {
      shown = arrived;
      slides.forEach((slide, i) => slide.classList.toggle('is-active', i === arrived));
      if (arrived >= 0) {
        [burst, burst2].forEach(ring => {
          ring.classList.remove('go');
          void ring.getBoundingClientRect();
          ring.classList.add('go');
        });
      }
    }
  };
  requestAnimationFrame(frame);

  const top = () => scrollY + work.getBoundingClientRect().top;
  return {
    goTo: key => PF.scrollToY(top() + introSpan + span * ((key === 'profile' ? total - 1 : order.indexOf(key)) + 0.65)),
    current: () => {
      const y = -work.getBoundingClientRect().top;
      if (y < introSpan * 0.5 || y > work.offsetHeight - innerHeight * 0.5) return -1;
      return clamp(Math.floor((y - introSpan) / span), 0, total - 1);
    },
  };
};
