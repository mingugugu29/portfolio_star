/* 복사 권한이 없으면 화면의 메일 주소를 직접 복사할 수 있게 안내한다. */
(() => {
  const button = document.querySelector('#copy-email');
  const email = document.querySelector('#contact-email');
  const status = document.querySelector('#copy-status');
  let timer;
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      status.textContent = '이메일 주소를 복사했어요.';
      /* 성공했을 때만 잠깐 체크 아이콘 — 연달아 누르면 시간을 다시 잰다 */
      clearTimeout(timer);
      button.classList.add('copied');
      timer = setTimeout(() => button.classList.remove('copied'), 1500);
    } catch {
      clearTimeout(timer);
      button.classList.remove('copied');
      status.textContent = '자동 복사가 제한되어 있어요. 위 이메일 주소를 선택해 복사해 주세요.';
    } finally {
      button.disabled = false;
    }
  });
})();
