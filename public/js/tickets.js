async function loadTickets() {
  const isAuthenticated = await checkAuth();

  if (!isAuthenticated) {
    window.location.href = '/login';
    return;
  }

  const loadingContainer = document.getElementById('loadingContainer');
  const ticketsContainer = document.getElementById('ticketsContainer');

  try {
    const response = await fetch('/api/tickets/my-tickets', {
      credentials: 'include'
    });

    const data = await response.json();

    loadingContainer.style.display = 'none';

    if (data.tickets.length === 0) {
      ticketsContainer.innerHTML = `
        <div class="empty-state">
          <h3>No Tickets Yet</h3>
          <p>You haven't booked any tickets yet</p>
          <a href="/events" class="btn btn-primary">Browse Events</a>
        </div>
      `;
      return;
    }

    ticketsContainer.innerHTML = data.tickets.map(ticket => `
      <div class="ticket-card">
        <div class="ticket-header">
          <div>
            <h3>${ticket.event.title}</h3>
            <p style="color: var(--text-light); margin: 0;">${ticket.ticket_code}</p>
          </div>
          <span class="badge ${getStatusBadgeClass(ticket.status)}">${ticket.status.replace('_', ' ').toUpperCase()}</span>
        </div>

        <div class="event-info">
          <span>📅</span>
          <span>${formatDate(ticket.event.event_date)} at ${formatTime(ticket.event.event_time)}</span>
        </div>
        <div class="event-info">
          <span>📍</span>
          <span>${ticket.event.venue}</span>
        </div>
        <div class="event-info">
          <span>💰</span>
          <span>${formatCurrency(ticket.event.price)}</span>
        </div>
        <div class="event-info">
          <span>📅</span>
          <span>Booked on ${formatDate(ticket.booking_date)}</span>
        </div>

        <div class="action-buttons">
          <button class="btn btn-primary" onclick="viewTicketDetail('${ticket.id}')">View Details</button>
          ${ticket.status === 'active' ? `<button class="btn btn-danger" onclick="cancelTicket('${ticket.id}')">Cancel Ticket</button>` : ''}
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Failed to load tickets:', error);
    loadingContainer.innerHTML = '<p class="alert alert-error">Failed to load tickets</p>';
  }
}

async function viewTicketDetail(ticketId) {
  try {
    const response = await fetch(`/api/tickets/${ticketId}`, {
      credentials: 'include'
    });

    const data = await response.json();
    const ticket = data.ticket;

    const modal = document.getElementById('ticketDetailModal');
    const content = document.getElementById('ticketDetailContent');

    content.innerHTML = `
      <h2>Ticket Details</h2>

      <div style="text-align: center; margin: 1.5rem 0;">
        <span class="badge ${getStatusBadgeClass(ticket.status)}" style="font-size: 1rem; padding: 0.5rem 1rem;">${ticket.status.replace('_', ' ').toUpperCase()}</span>
      </div>

      <h3>${ticket.event.title}</h3>
      <p style="color: var(--text-light);">${ticket.event.description}</p>

      <div style="margin: 1.5rem 0;">
        <div class="event-info">
          <span>🎫</span>
          <span><strong>Ticket Code:</strong> ${ticket.ticket_code}</span>
        </div>
        <div class="event-info">
          <span>📅</span>
          <span><strong>Event Date:</strong> ${formatDate(ticket.event.event_date)} at ${formatTime(ticket.event.event_time)}</span>
        </div>
        <div class="event-info">
          <span>📍</span>
          <span><strong>Venue:</strong> ${ticket.event.venue}</span>
        </div>
        <div class="event-info">
          <span>💰</span>
          <span><strong>Price:</strong> ${formatCurrency(ticket.event.price)}</span>
        </div>
        <div class="event-info">
          <span>📅</span>
          <span><strong>Booked:</strong> ${formatDate(ticket.booking_date)}</span>
        </div>
      </div>

      ${ticket.status === 'active' ? `
        <div class="qr-code-container">
          <h3>QR Code</h3>
          <img src="${ticket.qr_code_data}" alt="QR Code">
          <p style="color: var(--text-light); margin-top: 0.5rem;">Show this QR code at the venue entrance</p>
        </div>
      ` : ''}

      <div class="action-buttons">
        ${ticket.status === 'active' ? `<button class="btn btn-danger" onclick="cancelTicket('${ticket.id}')">Cancel Ticket</button>` : ''}
        <button class="btn btn-outline" onclick="closeTicketDetail()">Close</button>
      </div>
    `;

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load ticket details:', error);
    showAlert('Failed to load ticket details', 'error');
  }
}

function closeTicketDetail() {
  const modal = document.getElementById('ticketDetailModal');
  modal.classList.remove('active');
}

async function cancelTicket(ticketId) {
  if (!confirm('Are you sure you want to cancel this ticket? This action cannot be undone.')) {
    return;
  }

  try {
    const response = await fetch(`/api/tickets/${ticketId}/cancel`, {
      method: 'PUT',
      credentials: 'include'
    });

    const data = await response.json();

    if (response.ok) {
      showAlert('Ticket cancelled successfully', 'success');
      closeTicketDetail();
      loadTickets();
    } else {
      showAlert(data.error || 'Failed to cancel ticket', 'error');
    }
  } catch (error) {
    console.error('Failed to cancel ticket:', error);
    showAlert('Failed to cancel ticket', 'error');
  }
}

loadTickets();
