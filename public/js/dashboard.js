async function loadDashboard() {
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    window.location.href = '/login';
    return;
  }

  const dashboardTitle = document.getElementById('dashboardTitle');
  const dashboardSubtitle = document.getElementById('dashboardSubtitle');
  const dashboardContent = document.getElementById('dashboardContent');

  dashboardTitle.textContent = `${currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)} Dashboard`;
  dashboardSubtitle.textContent = `Welcome back, ${currentUser.name}!`;

  if (currentUser.role === 'admin') {
    loadAdminDashboard();
  } else if (currentUser.role === 'organizer') {
    loadOrganizerDashboard();
  } else {
    loadAttendeeDashboard();
  }
}

async function loadAdminDashboard() {
  try {
    const response = await fetch('/api/reports/admin/dashboard', {
      credentials: 'include'
    });

    const data = await response.json();

    const dashboardContent = document.getElementById('dashboardContent');
    dashboardContent.innerHTML = `
      <div class="dashboard-stats">
        <div class="stat-card">
          <h3>${data.users.total}</h3>
          <p>Total Users</p>
        </div>
        <div class="stat-card">
          <h3>${data.events.total}</h3>
          <p>Total Events</p>
        </div>
        <div class="stat-card">
          <h3>${data.tickets.total}</h3>
          <p>Total Tickets</p>
        </div>
        <div class="stat-card">
          <h3>${formatCurrency(data.revenue.total)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      <div class="card">
        <h3>User Statistics</h3>
        <p>Admins: ${data.users.byRole.admin || 0}</p>
        <p>Organizers: ${data.users.byRole.organizer || 0}</p>
        <p>Attendees: ${data.users.byRole.attendee || 0}</p>
      </div>

      <div class="card">
        <h3>Ticket Statistics</h3>
        <p>Active: ${data.tickets.byStatus.active || 0}</p>
        <p>Checked In: ${data.tickets.byStatus.checked_in || 0}</p>
        <p>Cancelled: ${data.tickets.byStatus.cancelled || 0}</p>
      </div>
    `;
  } catch (error) {
    console.error('Failed to load admin dashboard:', error);
  }
}

async function loadOrganizerDashboard() {
  try {
    const [eventsResponse, reportResponse] = await Promise.all([
      fetch('/api/events/my-events', { credentials: 'include' }),
      fetch('/api/reports/organizer/summary', { credentials: 'include' })
    ]);

    const eventsData = await eventsResponse.json();
    const reportData = await reportResponse.json();

    const dashboardContent = document.getElementById('dashboardContent');
    dashboardContent.innerHTML = `
      <div class="dashboard-stats">
        <div class="stat-card">
          <h3>${reportData.summary.totalEvents}</h3>
          <p>My Events</p>
        </div>
        <div class="stat-card">
          <h3>${reportData.summary.totalTicketsSold}</h3>
          <p>Tickets Sold</p>
        </div>
        <div class="stat-card">
          <h3>${formatCurrency(reportData.summary.totalRevenue)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      <div class="card">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
          <h3>My Events</h3>
          <button class="btn btn-primary" onclick="openEventModal()">Create Event</button>
        </div>
        <div id="eventsListContainer"></div>
      </div>
    `;

    displayOrganizerEvents(eventsData.events);
  } catch (error) {
    console.error('Failed to load organizer dashboard:', error);
  }
}

function displayOrganizerEvents(events) {
  const container = document.getElementById('eventsListContainer');

  if (events.length === 0) {
    container.innerHTML = '<p class="empty-state">No events yet. Create your first event!</p>';
    return;
  }

  container.innerHTML = `
    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>Title</th>
            <th>Date</th>
            <th>Seats</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${events.map(event => `
            <tr>
              <td>${event.title}</td>
              <td>${formatDate(event.event_date)}</td>
              <td>${event.available_seats} / ${event.total_seats}</td>
              <td>${formatCurrency(event.price)}</td>
              <td>
                <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="editEvent('${event.id}')">Edit</button>
                <button class="btn btn-danger" style="padding: 0.5rem 1rem; font-size: 0.9rem;" onclick="deleteEvent('${event.id}')">Delete</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

async function loadAttendeeDashboard() {
  try {
    const response = await fetch('/api/tickets/my-tickets', {
      credentials: 'include'
    });

    const data = await response.json();

    const activeTickets = data.tickets.filter(t => t.status === 'active').length;
    const checkedInTickets = data.tickets.filter(t => t.status === 'checked_in').length;
    const upcomingEvents = data.tickets.filter(t => {
      const eventDate = new Date(t.event.event_date);
      return eventDate > new Date() && t.status === 'active';
    }).length;

    const dashboardContent = document.getElementById('dashboardContent');
    dashboardContent.innerHTML = `
      <div class="dashboard-stats">
        <div class="stat-card">
          <h3>${data.tickets.length}</h3>
          <p>Total Tickets</p>
        </div>
        <div class="stat-card">
          <h3>${activeTickets}</h3>
          <p>Active Tickets</p>
        </div>
        <div class="stat-card">
          <h3>${upcomingEvents}</h3>
          <p>Upcoming Events</p>
        </div>
        <div class="stat-card">
          <h3>${checkedInTickets}</h3>
          <p>Events Attended</p>
        </div>
      </div>

      <div class="card">
        <h3>Quick Actions</h3>
        <div class="btn-group">
          <a href="/events" class="btn btn-primary">Browse Events</a>
          <a href="/my-tickets" class="btn btn-secondary">View My Tickets</a>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Failed to load attendee dashboard:', error);
  }
}

function openEventModal(eventId = null) {
  const modal = document.getElementById('eventModal');
  const form = document.getElementById('eventForm');
  const modalTitle = document.getElementById('modalTitle');

  form.reset();
  document.getElementById('eventId').value = eventId || '';
  modalTitle.textContent = eventId ? 'Edit Event' : 'Create Event';

  if (eventId) {
    loadEventData(eventId);
  }

  modal.classList.add('active');
}

function closeEventModal() {
  const modal = document.getElementById('eventModal');
  modal.classList.remove('active');
}

async function loadEventData(eventId) {
  try {
    const response = await fetch(`/api/events/${eventId}`, {
      credentials: 'include'
    });

    const data = await response.json();
    const event = data.event;

    document.getElementById('title').value = event.title;
    document.getElementById('description').value = event.description;
    document.getElementById('event_date').value = event.event_date;
    document.getElementById('event_time').value = event.event_time;
    document.getElementById('venue').value = event.venue;
    document.getElementById('total_seats').value = event.total_seats;
    document.getElementById('price').value = event.price;
  } catch (error) {
    console.error('Failed to load event data:', error);
  }
}

document.getElementById('eventForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const eventId = document.getElementById('eventId').value;
  const formData = {
    title: document.getElementById('title').value,
    description: document.getElementById('description').value,
    event_date: document.getElementById('event_date').value,
    event_time: document.getElementById('event_time').value,
    venue: document.getElementById('venue').value,
    total_seats: document.getElementById('total_seats').value,
    price: document.getElementById('price').value
  };

  try {
    const url = eventId ? `/api/events/${eventId}` : '/api/events';
    const method = eventId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(formData)
    });

    const data = await response.json();

    if (response.ok) {
      closeEventModal();
      loadDashboard();
      alert(data.message);
    } else {
      alert(data.error || 'Failed to save event');
    }
  } catch (error) {
    console.error('Failed to save event:', error);
    alert('Failed to save event');
  }
});

function editEvent(eventId) {
  openEventModal(eventId);
}

async function deleteEvent(eventId) {
  if (!confirm('Are you sure you want to delete this event?')) {
    return;
  }

  try {
    const response = await fetch(`/api/events/${eventId}`, {
      method: 'DELETE',
      credentials: 'include'
    });

    const data = await response.json();

    if (response.ok) {
      loadDashboard();
      alert(data.message);
    } else {
      alert(data.error || 'Failed to delete event');
    }
  } catch (error) {
    console.error('Failed to delete event:', error);
    alert('Failed to delete event');
  }
}

loadDashboard();
