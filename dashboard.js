(function () {
  // Re-check on the JS side too (belt and suspenders beyond the inline head guard).
  const session = requireAuth();
  if (!session) return;

  const user = findUserByIdentifier(session.username);
  if (!user) {
    // The account backing this session no longer exists — force re-login.
    clearSession();
    window.location.replace('login.html');
    return;
  }

  const dial = renderDial(document.getElementById('dial'), { size: 76 });
  dial.setStrength(1);
  dial.setUnlocked(true);

  document.getElementById('welcome-heading').textContent = `Welcome back, ${user.username}`;
  document.getElementById('info-username').textContent = user.username;
  document.getElementById('info-email').textContent = user.email;
  document.getElementById('info-issued').textContent = new Date(session.issuedAt).toLocaleString();
  document.getElementById('info-expires').textContent = new Date(session.expiresAt).toLocaleString();

  document.getElementById('logout-btn').addEventListener('click', () => {
    clearSession();
    window.location.href = 'login.html';
  });
})();
