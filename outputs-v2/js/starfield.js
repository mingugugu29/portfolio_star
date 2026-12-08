/* 배경 별: 반짝임, 깊이감, 별똥별, 비행 중 속도선(PF.warp) */
PF.warp = 0;
PF.starfield = () => {
  const canvas = document.querySelector('#sky');
  const ctx = canvas.getContext('2d');
  let width, height, stars, shooting = null, nextShot = 1500, warp = 0, lastY = scrollY;

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth;
    height = innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.round(width * height / 6500) }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      depth: 0.15 + Math.random() * 0.85, phase: Math.random() * 6.28,
    }));
    if (PF.reduced) draw(0);
  };

  const draw = time => {
    ctx.clearRect(0, 0, width, height);
    const speed = PF.clamp((scrollY - lastY) / 60, -1, 1);
    lastY = scrollY;
    warp += (PF.warp - warp) * 0.12;
    for (const s of stars) {
      const y = ((s.y - scrollY * s.depth * 0.25 - time * 0.004 * s.depth) % height + height) % height;
      const alpha = 0.25 + s.depth * 0.5 + Math.sin(time * 0.002 + s.phase) * 0.2;
      ctx.strokeStyle = ctx.fillStyle = `rgba(200,220,255,${PF.clamp(alpha)})`;
      if (warp > 0.03) {
        const dx = s.x - width / 2, dy = y - height / 2;
        const length = warp * s.depth * 0.16;
        ctx.lineWidth = s.depth * 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, y);
        ctx.lineTo(s.x + dx * length, y + dy * length);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(s.x, y - speed * s.depth * 6, s.depth * 1.3, 0, 6.28);
      ctx.fill();
    }
    if (!shooting && time > nextShot) {
      shooting = { x: width * (0.3 + Math.random() * 0.7), y: height * Math.random() * 0.4, born: time };
    }
    if (shooting) {
      const age = (time - shooting.born) / 900;
      const x = shooting.x - age * 420, y = shooting.y + age * 190;
      const tail = ctx.createLinearGradient(x, y, x + 130, y - 59);
      tail.addColorStop(0, `rgba(235,245,255,${PF.clamp(1 - age)})`);
      tail.addColorStop(1, 'rgba(235,245,255,0)');
      ctx.strokeStyle = tail;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 130, y - 59);
      ctx.stroke();
      if (age >= 1) { shooting = null; nextShot = time + 1800 + Math.random() * 2800; }
    }
  };

  addEventListener('resize', resize);
  resize();
  if (PF.reduced) return;
  const loop = time => { draw(time); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
};
