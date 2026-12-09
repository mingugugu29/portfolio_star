/* 복사 권한이 없으면 화면의 메일 주소를 직접 복사할 수 있게 안내한다. */
(() => {
  const button = document.querySelector('#copy-email');
  const email = document.querySelector('#contact-email');
  const status = document.querySelector('#copy-status');
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      await navigator.clipboard.writeText(email.textContent.trim());
      status.textContent = '이메일 주소를 복사했어요.';
    } catch {
      status.textContent = '자동 복사가 제한되어 있어요. 위 이메일 주소를 선택해 복사해 주세요.';
    } finally {
      button.disabled = false;
    }
  });
})();
