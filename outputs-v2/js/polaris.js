/* 사진처럼 보이는 북극성: 빛 번짐 + 렌즈 회절 광선을 캔버스에 한 번 그린다 */
PF.drawPolaris = () => {
  const size = 1000, c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  canvas.className = 'polaris-star';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'lighter';

  /* 중심에서 바깥으로 부드럽게 사라지는 빛 */
  const glow = (radius, stops) => {
    const g = ctx.createRadialGradient(c, c, 0, c, c, radius);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(c, c, radius, 0, Math.PI * 2);
    ctx.fill();
  };
  /* 가늘고 끝이 흐려지는 광선 한 줄 */
  const ray = (angle, length, width, alpha, tint = '214,228,255') => {
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, length, 0);
    g.addColorStop(0, `rgba(255,252,240,${alpha})`);
    g.addColorStop(0.28, `rgba(${tint},${alpha * 0.45})`);
    g.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -width);
    ctx.quadraticCurveTo(length * 0.2, -width * 0.25, length, 0);
    ctx.quadraticCurveTo(length * 0.2, width * 0.25, 0, width);
    ctx.fill();
    ctx.restore();
  };

  glow(c, [[0, 'rgba(150,185,255,.24)'], [0.35, 'rgba(110,150,235,.09)'], [1, 'rgba(90,130,220,0)']]);
  glow(210, [[0, 'rgba(255,238,200,.55)'], [0.3, 'rgba(255,225,175,.18)'], [1, 'rgba(255,220,170,0)']]);

  /* 자잘한 빛살: 매번 같은 모양이 나오도록 고정된 난수 */
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 150; i++) {
    ray(random() * Math.PI * 2, 55 + random() ** 3 * 190, 0.7 + random(), 0.08 + random() * 0.16);
  }

  const tilt = -0.07;
  for (let i = 0; i < 4; i++) {
    const angle = tilt + i * Math.PI / 2;
    ray(angle, c * 0.97, 9, 0.28);
    ray(angle, c * 0.9, 2.6, 0.95);
    ray(angle + Math.PI / 4, c * 0.36, 1.8, 0.45, '255,226,190');
  }

  /* 타오르는 중심 */
  glow(86, [[0, 'rgba(255,255,255,1)'], [0.16, 'rgba(255,253,244,.96)'], [0.34, 'rgba(255,236,196,.5)'], [1, 'rgba(255,214,150,0)']]);
  glow(24, [[0, '#fff'], [0.7, '#fff'], [1, 'rgba(255,255,255,0)']]);
  return canvas;
};
