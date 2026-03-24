const API_BASE = '/api';

let currentUser = null;

async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE}/auth/session`, {
      credentials: 'include'
    });

    if (response.ok) {
      const data = await response.json();
      currentUser = data.user;
      updateNavigation();
      return true;
    } else {
      currentUser = null;
      updateNavigation();
      return false;
    }
  } catch (error) {
    console.error('Auth check failed:', error);
    return false;
  }
}

function updateNavigation() {
  const navLinks = document.getElementById('navLinks');
  if (!navLinks) return;

  if (currentUser) {
    navLinks.innerHTML = `
      <a href="/events">Events</a>
      <a href="/dashboard">Dashboard</a>
      <a href="/my-tickets">My Tickets</a>
      ${currentUser.role === 'admin' || currentUser.role === 'organizer' ? '<a href="/reports">Reports</a>' : ''}
      <a href="#" onclick="logout()">Logout (${currentUser.name})</a>
    `;
  } else {
    navLinks.innerHTML = `
      <a href="/">Home</a>
      <a href="/events">Events</a>
      <a href="/login">Login</a>
      <a href="/register">Register</a>
    `;
  }
}

async function logout() {
  try {
    const response = await fetch(`${API_BASE}/auth/logout`, {
      method: 'POST',
      credentials: 'include'
    });

    if (response.ok) {
      currentUser = null;
      window.location.href = '/';
    }
  } catch (error) {
    console.error('Logout failed:', error);
  }
}

function showAlert(message, type = 'info') {
  const container = document.getElementById('alertContainer');
  if (!container) return;

  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;

  container.innerHTML = '';
  container.appendChild(alert);

  setTimeout(() => {
    alert.remove();
  }, 5000);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

function formatTime(timeString) {
  const [hours, minutes] = timeString.split(':');
  const hour = parseInt(hours);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${ampm}`;
}

function formatCurrency(amount) {
  return `$${parseFloat(amount).toFixed(2)}`;
}

function getStatusBadgeClass(status) {
  const statusMap = {
    'active': 'badge-success',
    'checked_in': 'badge-info',
    'cancelled': 'badge-danger',
    'completed': 'badge-success',
    'pending': 'badge-warning',
    'failed': 'badge-danger'
  };
  return statusMap[status] || 'badge-info';
}

checkAuth();
