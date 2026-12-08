/* B안: 다음 프로젝트가 아래에서 올라와 이전 화면을 덮는다 */
PF.stack = work => {
  const { el, clamp, order } = PF;
  const intro = el('div', 'stack-intro');
  intro.innerHTML = '<span class="eyebrow">SELECTED WORK / THE BIG DIPPER</span><div class="flight-intro"><h2>Guided by<br><em>curiosity.</em></h2></div>';
  const slides = order.map(PF.createSlide);
  work.append(intro, ...slides);

  /* sticky 요소는 화면 위치가 고정되므로, 원래 문서 위치는 앞의 높이와 간격으로 계산한다 */
  const documentTop = index => {
    let top = scrollY + work.getBoundingClientRect().top + intro.offsetHeight;
    for (let i = 0; i < index; i++) {
      top += slides[i].offsetHeight + parseFloat(getComputedStyle(slides[i]).marginBottom);
    }
    return top;
  };

  const update = () => {
    slides.forEach((slide, i) => {
      const rect = slide.getBoundingClientRect();
      const next = slides[i + 1];
      const cover = next ? clamp(1 - next.getBoundingClientRect().top / innerHeight) : 0;
      if (rect.top < innerHeight * 0.82) slide.classList.add('is-active');
      else if (rect.top > innerHeight * 0.96) slide.classList.remove('is-active');
      slide.inert = cover > 0.95;
      if (PF.reduced) return;
      slide.style.scale = 1 - cover * 0.09;
      slide.style.setProperty('--dim', cover * 0.72);
      slide.style.setProperty('--drift', `${(rect.top / innerHeight) * 30 - 6}vw`);
    });
  };
  if (PF.reduced) slides.forEach(slide => slide.classList.add('is-active'));
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  requestAnimationFrame(update);

  return {
    goTo: key => PF.scrollToY(documentTop(order.indexOf(key))),
    current: () => {
      const rect = work.getBoundingClientRect();
      if (rect.bottom < innerHeight * 0.5) return -1;
      let current = -1;
      slides.forEach((slide, i) => { if (slide.getBoundingClientRect().top < innerHeight * 0.5) current = i; });
      return current;
    },
  };
};
