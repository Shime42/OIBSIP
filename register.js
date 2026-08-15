(function () {
  const dial = renderDial(document.getElementById('dial'));

  const form = document.getElementById('register-form');
  const usernameEl = document.getElementById('username');
  const emailEl = document.getElementById('email');
  const passwordEl = document.getElementById('password');
  const confirmEl = document.getElementById('confirm');
  const submitBtn = document.getElementById('submit-btn');
  const formBanner = document.getElementById('form-banner');

  const reqLength = document.getElementById('req-length');
  const reqNumber = document.getElementById('req-number');

  function showFieldError(inputEl, errorEl, message) {
    errorEl.textContent = message || '';
    inputEl.classList.toggle('invalid', Boolean(message));
    inputEl.classList.toggle('valid', !message && inputEl.value.trim() !== '');
  }

  function clearBanner() {
    formBanner.textContent = '';
    formBanner.classList.remove('show');
  }

  function showBanner(message) {
    formBanner.textContent = message;
    formBanner.classList.add('show');
  }

  function updateStrengthUI() {
    const reqs = passwordRequirements(passwordEl.value);
    reqLength.classList.toggle('met', reqs.length);
    reqNumber.classList.toggle('met', reqs.number);
    const metCount = Number(reqs.length) + Number(reqs.number);
    // include a little credit for password length beyond the minimum for a livelier dial
    const lengthBonus = Math.min(passwordEl.value.length / 16, 1);
    const fraction = Math.min((metCount / 2) * 0.7 + lengthBonus * 0.3, 1);
    dial.setStrength(passwordEl.value ? fraction : 0);
  }

  passwordEl.addEventListener('input', () => {
    updateStrengthUI();
    if (passwordEl.classList.contains('invalid')) {
      showFieldError(passwordEl, document.getElementById('password-error'), validatePasswordField(passwordEl.value));
    }
  });

  usernameEl.addEventListener('blur', () => {
    showFieldError(usernameEl, document.getElementById('username-error'), validateIdentifierField(usernameEl.value));
  });

  emailEl.addEventListener('blur', () => {
    const val = emailEl.value.trim();
    const msg = !val ? 'Enter an email address.' : !isValidEmail(val) ? 'Enter a valid email address.' : null;
    showFieldError(emailEl, document.getElementById('email-error'), msg);
  });

  confirmEl.addEventListener('input', () => {
    const msg = confirmEl.value !== passwordEl.value ? 'Passwords do not match.' : null;
    showFieldError(confirmEl, document.getElementById('confirm-error'), confirmEl.value ? msg : null);
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearBanner();

    const username = usernameEl.value.trim();
    const email = emailEl.value.trim();
    const password = passwordEl.value;
    const confirm = confirmEl.value;

    const usernameErr = validateIdentifierField(username);
    const emailErr = !email ? 'Enter an email address.' : !isValidEmail(email) ? 'Enter a valid email address.' : null;
    const passwordErr = validatePasswordField(password);
    const confirmErr = confirm !== password ? 'Passwords do not match.' : null;

    showFieldError(usernameEl, document.getElementById('username-error'), usernameErr);
    showFieldError(emailEl, document.getElementById('email-error'), emailErr);
    showFieldError(passwordEl, document.getElementById('password-error'), passwordErr);
    showFieldError(confirmEl, document.getElementById('confirm-error'), confirmErr);

    if (usernameErr || emailErr || passwordErr || confirmErr) {
      showBanner('Fix the highlighted fields before continuing.');
      dial.shake();
      return;
    }

    const existing = findUserByIdentifier(username) || findUserByIdentifier(email);
    if (existing) {
      showBanner('That username or email is already registered.');
      dial.shake();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sealing…';

    const salt = randomSaltHex();
    const passwordHash = await hashPassword(password, salt);

    const users = getUsers();
    users.push({
      id: bytesToHex(crypto.getRandomValues(new Uint8Array(8))),
      username,
      email,
      salt,
      passwordHash,
      createdAt: new Date().toISOString(),
    });
    saveUsers(users);

    dial.setStrength(1);
    formBanner.classList.remove('error');
    formBanner.classList.add('success', 'show');
    formBanner.textContent = 'Account created. Redirecting to sign in…';

    setTimeout(() => {
      window.location.href = 'login.html?registered=1';
    }, 900);
  });
})();
