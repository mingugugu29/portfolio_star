/* 시간 t(초)의 장면 하나를 그린다. 같은 t 는 같은 구도가 된다 */
(() => {
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (t, from, to) => clamp((t - from) / (to - from));
  const ease = v => v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
  const mix = (a, b, k) => a + (b - a) * k;
  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d');
  const polaris = Cover.drawPolaris();
  let width = 0, height = 0, dust = [], sky = [];

  const glow = (x, y, radius, color, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(${color},${alpha})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };

  Cover.setSky = count => { sky = Cover.build(count); };

  Cover.resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    dust = Array.from({ length: Math.round(width * height / 3800) }, () => ({
      x: random(), y: random(), depth: 0.15 + random() ** 2 * 0.85, phase: random() * 6.28,
    }));
  };

  /* 월드 좌표의 상자를 화면의 영역에 맞추는 카메라 */
  const fit = (box, area) => ({
    scale: Math.min(area.w / (box.w || 1), area.h / (box.h || 1)),
    x: box.x, y: box.y, sx: area.x, sy: area.y,
  });

  const camera = t => {
    const points = [Cover.polaris, ...sky.filter(c => c.active).flatMap(c => c.stars.map(s => s.point))];
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const box = {
      x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2,
      w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys),
    };
    const narrow = width <= 760;
    const wide = fit(box, { x: width * 0.5, y: height * 0.48, w: width * 0.84, h: height * 0.7 });
    const final = fit(box, narrow
      ? { x: width * 0.5, y: height * 0.34, w: width * 0.8, h: height * 0.4 }
      : { x: width * 0.725, y: height * 0.47, w: width * 0.43, h: height * 0.62 });
    const start = { scale: wide.scale * 1.7, x: Cover.polaris[0], y: Cover.polaris[1], sx: width / 2, sy: height * 0.46 };
    const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map(key => [key, mix(a[key], b[key], k)]));
    const view = blend(blend(start, wide, ease(span(t, 1.2, 2.4))), final, ease(span(t, 4.5, 6)));
    return { view, at: p => [(p[0] - view.x) * view.scale + view.sx, (p[1] - view.y) * view.scale + view.sy] };
  };

  const background = (t, now, view) => {
    ctx.fillStyle = '#05070f';
    ctx.fillRect(0, 0, width, height);
    const mist = 0.35 + 0.65 * span(t, 0.2, 6);
    const reach = Math.max(width, height);
    glow(width * 0.72, height * 0.4, reach * 0.5, '52,80,150', 0.26 * mist);
    glow(width * 0.55, height * 0.72, reach * 0.34, '100,74,150', 0.15 * mist);
    glow(width * 0.1, height * 0.12, reach * 0.3, '40,100,130', 0.12 * mist);
    const appear = span(t, 0.1, 2.2);
    const zoom = 1 + (view.scale / 2) * 0.05;
    for (const s of dust) {
      const k = 1 + (zoom - 1) * s.depth;
      const x = (s.x - 0.5) * width * k + width / 2;
      const y = (s.y - 0.5) * height * k + height / 2;
      const alpha = (0.15 + s.depth * 0.55 + Math.sin(now * 0.0018 + s.phase) * 0.16) * appear;
      ctx.fillStyle = `rgba(200,218,255,${clamp(alpha)})`;
      ctx.beginPath();
      ctx.arc(x, y, s.depth * 1.35, 0, 6.28);
      ctx.fill();
    }
  };

  /* 선이 차례로 이어지고, 맨 앞에서 빛이 달린다 */
  const links = (constellation, t, at) => {
    const progress = span(t, 3, 4.45) * constellation.lines.length;
    constellation.lines.forEach(([a, b], i) => {
      const k = clamp(progress - i);
      if (!k) return;
      const from = at(a < 0 ? Cover.polaris : constellation.stars[a].point);
      const to = at(constellation.stars[b].point);
      const x = mix(from[0], to[0], k), y = mix(from[1], to[1], k);
      ctx.beginPath();
      ctx.moveTo(...from);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(150,185,245,.16)';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(190,212,250,.62)';
      ctx.lineWidth = 1;
      ctx.stroke();
      if (k < 1) glow(x, y, 22, '225,238,255', 0.95);
    });
    if (constellation.guide === undefined) return;
    const k = ease(span(t, 4, 4.8));
    if (!k) return;
    const from = at(constellation.stars[constellation.guide].point), to = at(Cover.polaris);
    ctx.setLineDash([3, 7]);
    ctx.strokeStyle = 'rgba(222,203,146,.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(...from);
    ctx.lineTo(mix(from[0], to[0], k), mix(from[1], to[1], k));
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const stars = (t, now, at) => {
    const lit = sky.filter(c => c.active).flatMap(c => c.stars)
      .sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
    const step = 1.15 / Math.max(lit.length - 1, 1);
    lit.forEach((star, i) => {
      const born = 1.55 + i * step;
      const k = ease(span(t, born, born + 0.35));
      if (!k) return;
      const [x, y] = at(star.point);
      const flare = Math.sin(span(t, born, born + 0.8) * Math.PI);
      const twinkle = 0.86 + Math.sin(now * 0.002 + i * 1.7) * 0.14;
      const color = star.project ? star.project.color : '170,195,235';
      const size = star.project ? 1 : 0.55;
      glow(x, y, (20 + flare * 34) * size, color, 0.55 * k * twinkle);
      ctx.fillStyle = `rgba(255,255,255,${k})`;
      ctx.beginPath();
      ctx.arc(x, y, 3 * size * k, 0, 6.28);
      ctx.fill();
      if (star.project) {
        const arm = (9 + flare * 18) * k;
        ctx.strokeStyle = `rgba(${color},${0.65 * k * twinkle})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    });
  };

  const labels = (t, at) => {
    const k = span(t, 5, 5.8);
    if (!k) return;
    ctx.font = `${width <= 760 ? 10 : 12}px 'Pretendard','Malgun Gothic',sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = `rgba(185,200,228,${k})`;
    /* 이름이 서로 겹치면 위·아래 다른 자리를 차례로 시도한다 */
    const placed = [];
    sky.flatMap(c => c.stars).filter(s => s.project?.name).sort((a, b) => a.index - b.index).forEach(star => {
      const [x, y] = at(star.point);
      const half = ctx.measureText(star.project.name).width / 2 + 3;
      const sides = star.index % 2 ? [-17, 28, -33, 44] : [28, -17, 44, -33];
      const free = dy => placed.every(b => Math.abs(b.x - x) >= b.half + half || Math.abs(b.y - y - dy) >= 15);
      const dy = sides.find(free) ?? sides[0];
      placed.push({ x, y: y + dy, half });
      ctx.fillText(star.project.name, x, y + dy);
    });
    const [x, y] = at(Cover.polaris);
    ctx.fillStyle = `rgba(222,203,146,${k})`;
    ctx.fillText('NORTH STAR', x, y - 30);
  };

  const northStar = (t, now, at) => {
    const rise = ease(span(t, 0.1, 1.5));
    if (!rise) return;
    const base = Math.min(width, height);
    const shrink = ease(span(t, 1.2, 2.4)), away = ease(span(t, 4.5, 6));
    const size = base * mix(mix(0.95, 0.52, shrink), 0.36, away) * (0.55 + rise * 0.45)
      * (1 + Math.sin(now * 0.0016) * 0.025);
    const [x, y] = at(Cover.polaris);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = rise;
    ctx.drawImage(polaris, x - size / 2, y - size / 2, size, size);
    ctx.restore();
  };

  /* 아직 채워지지 않은 우주: 앞으로 켜질 자리를 희미하게 */
  const future = (t, at) => {
    const k = span(t, 4.8, 6);
    ctx.fillStyle = `rgba(160,185,230,${0.22 * k})`;
    sky.filter(c => !c.active).flatMap(c => c.stars).forEach(star => {
      const [x, y] = at(star.point);
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, 6.28);
      ctx.fill();
    });
  };

  Cover.render = (t, now = 0) => {
    const { view, at } = camera(t);
    background(t, now, view);
    future(t, at);
    sky.filter(c => c.active).forEach(c => links(c, t, at));
    stars(t, now, at);
    northStar(t, now, at);
    labels(t, at);
  };
})();
