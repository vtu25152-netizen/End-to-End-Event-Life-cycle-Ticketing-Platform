async function loadReports() {
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    window.location.href = '/login';
    return;
  }

  if (currentUser.role !== 'admin' && currentUser.role !== 'organizer') {
    window.location.href = '/dashboard';
    return;
  }

  const loadingContainer = document.getElementById('loadingContainer');
  const reportsContainer = document.getElementById('reportsContainer');

  if (currentUser.role === 'admin') {
    loadAdminReports();
  } else {
    loadOrganizerReports();
  }
}

async function loadAdminReports() {
  const loadingContainer = document.getElementById('loadingContainer');
  const reportsContainer = document.getElementById('reportsContainer');

  try {
    const response = await fetch('/api/reports/admin/dashboard', {
      credentials: 'include'
    });

    const data = await response.json();

    loadingContainer.style.display = 'none';

    reportsContainer.innerHTML = `
      <h3>Overall Statistics</h3>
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

      <div class="grid">
        <div class="card">
          <h3>User Distribution</h3>
          <div style="margin-top: 1rem;">
            <p><strong>Admins:</strong> ${data.users.byRole.admin || 0}</p>
            <p><strong>Organizers:</strong> ${data.users.byRole.organizer || 0}</p>
            <p><strong>Attendees:</strong> ${data.users.byRole.attendee || 0}</p>
          </div>
        </div>

        <div class="card">
          <h3>Ticket Status</h3>
          <div style="margin-top: 1rem;">
            <p><strong>Active:</strong> ${data.tickets.byStatus.active || 0}</p>
            <p><strong>Checked In:</strong> ${data.tickets.byStatus.checked_in || 0}</p>
            <p><strong>Cancelled:</strong> ${data.tickets.byStatus.cancelled || 0}</p>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>All Events Performance</h3>
        <div id="allEventsReport"></div>
      </div>
    `;

    loadAllEventsReport();
  } catch (error) {
    console.error('Failed to load admin reports:', error);
    loadingContainer.innerHTML = '<p class="alert alert-error">Failed to load reports</p>';
  }
}

async function loadOrganizerReports() {
  const loadingContainer = document.getElementById('loadingContainer');
  const reportsContainer = document.getElementById('reportsContainer');

  try {
    const response = await fetch('/api/reports/organizer/summary', {
      credentials: 'include'
    });

    const data = await response.json();

    loadingContainer.style.display = 'none';

    reportsContainer.innerHTML = `
      <h3>Your Performance Summary</h3>
      <div class="dashboard-stats">
        <div class="stat-card">
          <h3>${data.summary.totalEvents}</h3>
          <p>Total Events</p>
        </div>
        <div class="stat-card">
          <h3>${data.summary.totalTicketsSold}</h3>
          <p>Tickets Sold</p>
        </div>
        <div class="stat-card">
          <h3>${formatCurrency(data.summary.totalRevenue)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      <div class="card">
        <h3>Event Performance</h3>
        ${data.eventStats.length === 0 ? '<p class="empty-state">No events created yet</p>' : `
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Total Seats</th>
                  <th>Tickets Sold</th>
                  <th>Occupancy</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                ${data.eventStats.map(stat => `
                  <tr>
                    <td>${stat.title}</td>
                    <td>${stat.totalSeats}</td>
                    <td>${stat.ticketsSold}</td>
                    <td>${stat.occupancyRate}%</td>
                    <td>${formatCurrency(stat.revenue)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        `}
      </div>
    `;
  } catch (error) {
    console.error('Failed to load organizer reports:', error);
    loadingContainer.innerHTML = '<p class="alert alert-error">Failed to load reports</p>';
  }
}

async function loadAllEventsReport() {
  try {
    const response = await fetch('/api/events', {
      credentials: 'include'
    });

    const data = await response.json();

    if (data.events.length === 0) {
      document.getElementById('allEventsReport').innerHTML = '<p class="empty-state">No events available</p>';
      return;
    }

    const eventsWithStats = await Promise.all(
      data.events.map(async (event) => {
        try {
          const reportResponse = await fetch(`/api/reports/event/${event.id}`, {
            credentials: 'include'
          });
          const reportData = await reportResponse.json();
          return { ...event, stats: reportData.statistics };
        } catch (error) {
          return { ...event, stats: null };
        }
      })
    );

    document.getElementById('allEventsReport').innerHTML = `
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Event</th>
              <th>Organizer</th>
              <th>Date</th>
              <th>Tickets Sold</th>
              <th>Revenue</th>
              <th>Occupancy</th>
            </tr>
          </thead>
          <tbody>
            ${eventsWithStats.map(event => `
              <tr>
                <td>${event.title}</td>
                <td>${event.organizer.name}</td>
                <td>${formatDate(event.event_date)}</td>
                <td>${event.stats ? event.stats.totalTicketsSold : 'N/A'}</td>
                <td>${event.stats ? formatCurrency(event.stats.totalRevenue) : 'N/A'}</td>
                <td>${event.stats ? event.stats.occupancyRate : 'N/A'}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    console.error('Failed to load events report:', error);
  }
}

loadReports();
