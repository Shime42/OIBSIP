(function () {
  const dial = renderDial(document.getElementById('dial'));

  const form = document.getElementById('login-form');
  const identifierEl = document.getElementById('identifier');
  const passwordEl = document.getElementById('password');
  const submitBtn = document.getElementById('submit-btn');
  const formBanner = document.getElementById('form-banner');
  const registeredBanner = document.getElementById('registered-banner');

  if (new URLSearchParams(window.location.search).get('registered') === '1') {
    registeredBanner.classList.add('show');
  }

  function showFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message || '';
    inputEl.classList.toggle('invalid', Boolean(message));
  }

  function clearBanner() {
    formBanner.textContent = '';
    formBanner.classList.remove('show');
  }

  function showBanner(message) {
    registeredBanner.classList.remove('show');
    formBanner.textContent = message;
    formBanner.classList.add('show');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearBanner();

    const identifier = identifierEl.value.trim();
    const password = passwordEl.value;

    const identifierErr = !identifier ? 'Enter your username or email.' : null;
    const passwordErr = !password ? 'Enter your password.' : null;

    showFieldError(identifierEl, document.getElementById('identifier-error'), identifierErr);
    showFieldError(passwordEl, document.getElementById('password-error'), passwordErr);

    if (identifierErr || passwordErr) {
      showBanner('Enter your username/email and password to continue.');
      dial.shake();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Checking…';

    dial.spin(async () => {
      const user = findUserByIdentifier(identifier);
      // Always hash something so timing doesn't leak whether the account exists.
      const saltToUse = user ? user.salt : 'no-such-user-salt';
      const attemptHash = await hashPassword(password, saltToUse);
      const ok = Boolean(user) && attemptHash === user.passwordHash;

      if (!ok) {
        // Deliberately generic — never reveal which field was wrong.
        showBanner('Incorrect username/email or password.');
        dial.shake();
        dial.setStrength(0);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Login';
        return;
      }

      dial.setUnlocked(true);
      dial.setStrength(1);
      createSession(user.username);
      formBanner.classList.remove('error');
      formBanner.classList.add('success', 'show');
      formBanner.textContent = 'Unlocked. Redirecting…';

      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 500);
    });
  });
})();
