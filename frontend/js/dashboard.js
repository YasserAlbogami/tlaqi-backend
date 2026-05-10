// Requires auth.js to be loaded first

document.addEventListener('DOMContentLoaded', async () => {
  initLang();

  if (!isLoggedIn()) {
    window.location.href = 'login.html';
    return;
  }

  const res = await authFetch(`${API}/api/auth/me/`);
  if (!res) return; // logout() already called

  if (!res.ok) {
    logout();
    return;
  }

  const user = await res.json();
  renderProfile(user);
});

function renderProfile(user) {
  // Avatar initials
  const initials = (user.full_name || 'U')
    .split(' ')
    .map(w => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  document.getElementById('avatar-initials').textContent = initials;

  document.getElementById('profile-name').textContent = user.full_name || '—';
  document.getElementById('profile-tlaqi-id').textContent = user.tlaqi_id || '—';

  const roleEl = document.getElementById('profile-role');
  roleEl.textContent = user.role || '—';
  roleEl.className = `role-chip role-${user.role}`;

  setValue('field-email', user.email);
  setValue('field-phone', user.phone_number);
  setValue('field-university', user.university);
  setValue('field-city', user.city);
  setValue('field-bio', user.bio);
  setValue('field-verified', user.is_verified ? '✓ Verified' : 'Not verified');
  setValue('field-joined', user.created_at ? new Date(user.created_at).toLocaleDateString() : '—');
}

function setValue(id, value) {
  const el = document.getElementById(id);
  if (!el) return;
  if (value) {
    el.textContent = value;
    el.classList.remove('empty');
  } else {
    el.textContent = '—';
    el.classList.add('empty');
  }
}
