/* A안: 스크롤하면 카메라가 북두칠성의 다음 별로 날아간다 */
PF.flight = work => {
  const { el, clamp, stars, starOf, order, cassiopeia, cassiopeiaStops, littleDipper } = PF;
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
  /* 카시오페이아 가운데 별에서 북극성으로 이어지는 점선 (실제 하늘에서도 북극성을 찾는 길잡이) */
  const north2 = make('path', 'north-guide');
  map.append(route, north, north2, trail, burst, burst2);

  /* 비행 경로: 북두칠성(메인) → 카시오페이아(케이스 스터디) → 작은곰(준비 중, 지나가기만) → 자루 끝 북극성(프로필) */
  const path = [...stars, ...cassiopeia, ...littleDipper, PF.polaris];
  const casStart = stars.length, ldStart = casStart + cassiopeia.length;
  const stops = [...starOf, ...cassiopeiaStops.map(i => casStart + i), path.length - 1];
  const total = stops.length;
  const ld = littleDipper;
  const figures = [
    [...stars, stars[3]],
    cassiopeia,
    [ld[0], ld[1], ld[2], ld[3], ld[0]],
    [ld[3], ld[4], ld[5], PF.polaris],
  ];
  const nodes = path.slice(0, -1).map((point, i) => {
    const dot = make('circle', 'node', { r: ldStart <= i ? 3 : 4 });
    const at = stops.indexOf(i);
    const label = make('text', 'node-label');
    label.textContent = at < 0 ? '' : PF.projects[order[at]].title;
    /* 카시오페이아 양 끝 별 이름은 바깥쪽 옆으로 (좁은 화면에서 가운데 별 이름과 겹치지 않게) */
    const side = i === casStart + cassiopeiaStops[0] ? -1 : i === casStart + cassiopeiaStops[cassiopeiaStops.length - 1] ? 1 : 0;
    if (side) label.style.textAnchor = side < 0 ? 'end' : 'start';
    map.append(dot, label);
    return { dot, label, point, project: at, side };
  });
  /* 별자리 이름 */
  const groupNames = [
    [stars, '북두칠성 · 메인 프로젝트', 100],
    [cassiopeia, '카시오페이아 · 케이스 스터디', -46],
    /* 작은곰 이름은 국자 왼쪽 (아래는 북두칠성 메그레즈, 위는 북극성 이름이라 자리가 없다) */
    [ld.slice(0, 4), '작은곰 · 마케터 시절 (준비 중)', 0, 'end'],
  ].map(([points, text, dy, anchor]) => {
    const label = make('text', 'group-label');
    /* 오른쪽 끝 별자리는 화면 밖으로 잘리지 않게 오른쪽 끝에 맞춘다 */
    if (anchor) label.style.textAnchor = anchor;
    label.textContent = text;
    map.append(label);
    const mean = n => points.reduce((s, p) => s + p[n], 0) / points.length;
    /* dy 0 + 오른쪽 정렬: 별자리 왼쪽 옆, 세로 가운데 */
    if (anchor && !dy) return { label, at: [Math.min(...points.map(p => p[0])), mean(1)], off: 5, dx: -16 };
    const cx = anchor ? Math.max(...points.map(p => p[0])) + 10 : mean(0);
    const cy = dy > 0 ? Math.max(...points.map(p => p[1])) : Math.min(...points.map(p => p[1]));
    /* 별과 이름 사이 간격은 화면 픽셀로 (확대 배율과 무관하게 글자가 별 이름과 겹치지 않게) */
    return { label, at: [cx, cy], off: dy > 0 ? 50 : -26, dx: 0 };
  });
  /* 북극성: 마지막 정거장 */
  const polarisDot = make('circle', 'node polaris', { r: 6 });
  const polarisLabel = make('text', 'node-label polaris');
  polarisLabel.textContent = '박민영 · NORTH STAR';
  map.append(polarisDot, polarisLabel, guide);


  const intro = el('div', 'flight-intro');
  intro.innerHTML = '<span class="eyebrow">SELECTED WORK / THE BIG DIPPER</span><h2>Guided by<br><em>curiosity.</em></h2><p>북두칠성의 메인 프로젝트 다섯,<br>카시오페이아의 케이스 스터디 셋을<br>지나 북극성에 닿습니다.</p>';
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
    /* 지도 높이: 별 범위(y -275~310, 585) + 위 별자리 이름 약 40px + 아래 별자리 이름 약 64px.
       빈 자리 가운데에 둔다 (12-11 여러 창 크기에서 위아래 여백을 재서 맞춤) */
    const place = (x, top, bottom, k) => [370, 20, x, (top + bottom) / 2, k];
    const fitH = (top, bottom) => (bottom - top - 104) / 585;
    /* 넓은 화면: 소개 글 오른쪽 빈 자리에 지도 전체를 맞춰 글과 겹치지 않게 */
    if (!narrow) {
      const left = intro.offsetLeft + intro.offsetWidth + 40, right = width - 30, top = 80, bottom = height - 20;
      const fit = Math.min((right - left - 120) / 640, fitH(top, bottom), 1.6);
      if (fit >= 0.6) return place((left + right) / 2, top, bottom, fit);
    } else {
      /* 좁은 화면: 소개 글 아래 빈 자리에 지도를 맞춘다 */
      const top = intro.offsetTop + intro.offsetHeight + 10, bottom = height - 16;
      const fit = Math.min((width - 50) / 660, fitH(top, bottom));
      if (fit >= 0.35) return place(width / 2, top, bottom, fit);
    }
    /* 옆이나 아래 빈 자리가 모자라면: 화면 전체(머리글 아래)에 맞춘다 */
    const top = 80, bottom = height - 20;
    /* 가로: 별 범위 x 95~642(가운데 370 기준 왼쪽 275, 오른쪽 272) + 왼쪽 여백 40px, 오른쪽 별 이름 약 100px */
    const k = Math.min(width / (narrow ? 680 : 760) * (narrow ? 0.95 : 0.9), fitH(top, bottom), (width - 140) / 547);
    const x = clamp(width * (narrow ? 0.5 : 0.64), 40 + 275 * k, width - 100 - 272 * k);
    return place(x, top, bottom, k);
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
    /* 3D 폰 데모가 같은 스크롤 진행도로 움직이도록 공유 */
    PF.progress = { index, t };
    camera = camera.map((v, n) => v + (target[n] - v) * follow60);
    light += (distance - light) * lightRate;

    const [cx, cy, sx, sy, k] = camera;
    const screen = ([x, yy]) => [sx + (x - cx) * k, sy + (yy - cy) * k];
    const line = points => points.map((p, i) => `${i ? 'L' : 'M'}${screen(p).join(' ')}`).join(' ');
    route.setAttribute('d', figures.map(line).join(' '));
    north.setAttribute('d', line([stars[5], PF.polaris])); /* 메라크 → 두베 → 북극성 */
    /* 별 이름 글자를 가로지르지 않게 조금 아래에서 시작 */
    const [c2, p0] = [cassiopeia[2], PF.polaris];
    north2.setAttribute('d', line([[c2[0] + (p0[0] - c2[0]) * 0.2, c2[1] + (p0[1] - c2[1]) * 0.2], p0]));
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
    groupNames.forEach(({ label, at, off, dx }) => {
      const [gx2, gy2] = screen(at);
      /* 이름이 화면 밖으로 잘리지 않게 양 끝 12px 안으로 */
      const len = label.getComputedTextLength(), anchor = label.style.textAnchor;
      const x = gx2 + dx;
      label.setAttribute('x', anchor === 'end' ? Math.max(x, len + 12) : anchor ? x : clamp(x, len / 2 + 12, width - len / 2 - 12));
      label.setAttribute('y', gy2 + off);
      label.style.opacity = index >= 0 && t > 0.3 ? 0 : 1;
    });
    nodes.forEach(({ dot, label, point, project, side }) => {
      const [px, py] = screen(point);
      dot.setAttribute('cx', px);
      dot.setAttribute('cy', py);
      dot.setAttribute('r', project === index && index >= 0 ? 8 : 4);
      label.setAttribute('x', px + side * 12);
      label.setAttribute('y', side ? py + 5 : py + 26);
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
