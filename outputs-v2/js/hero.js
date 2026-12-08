/* 표지: 별 순차 등장 + 마우스 시차, 아래 섹션 등장 */
PF.hero = () => {
  document.querySelectorAll('.constellation .star').forEach((star, i) => {
    star.style.animationDelay = `${0.5 + i * 0.3}s, ${3 + i * 0.4}s`;
  });
  const hero = document.querySelector('.hero');
  const map = document.querySelector('.constellation');
  if (!PF.reduced) {
    hero.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      map.style.setProperty('--px', `${(0.5 - event.clientX / innerWidth) * 34}px`);
      map.style.setProperty('--py', `${(0.5 - event.clientY / innerHeight) * 26}px`);
    });
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('.about, .lab, .contact').forEach(section => {
    section.classList.add('reveal');
    observer.observe(section);
  });
};
