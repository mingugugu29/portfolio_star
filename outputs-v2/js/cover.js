/* 표지 그리기: 진행률 p(0~1)의 장면 하나. now 는 반짝임에만 쓴다 */
PF.coverRenderer = canvas => {
  const { clamp } = PF;
  const span = (p, from, to) => clamp((p - from) / (to - from));
  const ease = v => v < 0.5 ? 4 * v * v * v : 1 - (-2 * v + 2) ** 3 / 2;
  const mix = (a, b, k) => a + (b - a) * k;
  const ctx = canvas.getContext('2d');
  const count = PF.coverSky.reduce((sum, c) => sum + c.stars.length, 0);
  let width = 0, height = 0, unit = 1, dust = [];

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    unit = Math.max(0.6, Math.min(1.25, Math.min(width / 1476, height / 800)));
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let seed = 23;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    dust = Array.from({ length: Math.round(width * height / 3200) }, () => ({
      x: random() - 0.5, y: random() - 0.5, size: 0.4 + random() ** 6 * 2, alpha: 0.15 + random() * 0.45, phase: random() * 6.28,
    }));
  };

  const dot = (x, y, radius, alpha) => {
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 6.28);
    ctx.fill();
  };
  const halo = (x, y, radius, alpha) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(196,208,255,${alpha})`);
    g.addColorStop(0.45, `rgba(150,164,222,${alpha * 0.42})`);
    g.addColorStop(1, 'rgba(130,145,205,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  };

  const background = (p, now, zoom, shift) => {
    ctx.fillStyle = '#080915';
    ctx.fillRect(0, 0, width, height);
    const g = ctx.createRadialGradient(width / 2, height * 0.42, 0, width / 2, height * 0.42, Math.max(width, height) * 0.55);
    g.addColorStop(0, `rgba(52,52,104,${0.32 * span(p, 0, 0.3)})`);
    g.addColorStop(1, 'rgba(52,52,104,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    const appear = span(p, 0.05, 0.32);
    const drift = 1 + (zoom - 1) * 0.12;
    for (const s of dust) {
      const alpha = clamp(s.alpha + Math.sin(now * 0.0017 + s.phase) * 0.14) * appear;
      dot(width / 2 + s.x * width * drift + shift.x * 10, height / 2 + s.y * height * drift + shift.y * 8, s.size * 0.75, alpha);
    }
  };

  const constellations = (p, now, zoom, drift) => {
    let index = 0;
    PF.coverSky.forEach(({ stars, lines }) => {
      const at = ([x, y]) => [width / 2 + x * width * zoom + drift.x * 30, height / 2 + y * height * zoom + drift.y * 22];
      /* 선: 별 사이로 빛이 이동하며 이어진다 */
      const progress = span(p, 0.47, 0.76) * lines.length;
      lines.forEach(([a, b], i) => {
        const k = clamp(progress - i);
        if (!k) return;
        const from = at(stars[a]), to = at(stars[b]);
        const x = mix(from[0], to[0], k), y = mix(from[1], to[1], k);
        ctx.strokeStyle = 'rgba(172,182,232,.46)';
        ctx.lineWidth = 1.2 * unit;
        ctx.beginPath();
        ctx.moveTo(...from);
        ctx.lineTo(x, y);
        ctx.stroke();
        if (k < 1) { halo(x, y, 20 * unit, 0.9); dot(x, y, 1.8 * unit, 1); }
      });
      /* 별: 하나씩 흩어져 나타난다 */
      stars.forEach(star => {
        const order = (index * 7) % count;
        const born = 0.19 + (order / count) * 0.26;
        const k = ease(span(p, born, born + 0.1));
        index += 1;
        if (!k) return;
        const [x, y] = at(star);
        const twinkle = 0.9 + Math.sin(now * 0.002 + index * 1.9) * 0.1;
        halo(x, y, 28 * unit * (0.5 + k * 0.5), 0.8 * k * twinkle);
        dot(x, y, 3.2 * unit * k, k);
      });
    });
  };

  /* 완성된 화면에서 북극성의 높이: 낮은 화면에서도 헤더 아래에 둔다 */
  const northTop = () => Math.max(height * 0.23, 114);

  const northStar = (p, now) => {
    const rise = ease(span(p, 0, 0.2));
    if (!rise) return;
    const x = width / 2, y = mix(height * 0.43, northTop(), ease(span(p, 0.68, 0.97)));
    const breath = 1 + Math.sin(now * 0.0015) * 0.035;
    halo(x, y, 112 * unit * breath * (0.6 + rise * 0.4), 0.82 * rise);
    halo(x, y, 17 * unit, rise);
    ctx.strokeStyle = `rgba(232,236,255,${0.65 * rise})`;
    ctx.lineWidth = 1.2 * unit;
    const arm = 27 * unit * rise;
    ctx.beginPath();
    ctx.moveTo(x - arm, y); ctx.lineTo(x + arm, y);
    ctx.moveTo(x, y - arm); ctx.lineTo(x, y + arm);
    ctx.stroke();
    dot(x, y, 5.5 * unit, rise);
  };

  const render = (p, now = 0, drift = { x: 0, y: 0 }) => {
    /* 카메라가 뒤로 물러난다 */
    const zoom = mix(1.42, 1, ease(span(p, 0.2, 1)));
    background(p, now, zoom, drift);
    constellations(p, now, zoom, drift);
    northStar(p, now);
  };

  return { resize, render, northTop };
};
