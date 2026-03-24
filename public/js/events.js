async function loadEvents() {
  const loadingContainer = document.getElementById('loadingContainer');
  const eventsContainer = document.getElementById('eventsContainer');

  try {
    const response = await fetch('/api/events');
    const data = await response.json();

    loadingContainer.style.display = 'none';

    if (data.events.length === 0) {
      eventsContainer.innerHTML = '<div class="empty-state"><h3>No Events Available</h3><p>Check back later for upcoming events</p></div>';
      return;
    }

    const upcomingEvents = data.events.filter(event => {
      const eventDate = new Date(event.event_date);
      return eventDate >= new Date();
    });

    if (upcomingEvents.length === 0) {
      eventsContainer.innerHTML = '<div class="empty-state"><h3>No Upcoming Events</h3><p>All events have passed</p></div>';
      return;
    }

    eventsContainer.innerHTML = upcomingEvents.map(event => `
      <div class="event-card">
        <div class="event-card-header">
          <h3>${event.title}</h3>
          <p style="margin: 0; opacity: 0.9;">by ${event.organizer.name}</p>
        </div>
        <div class="event-card-body">
          <div class="event-info">
            <span>📅</span>
            <span>${formatDate(event.event_date)} at ${formatTime(event.event_time)}</span>
          </div>
          <div class="event-info">
            <span>📍</span>
            <span>${event.venue}</span>
          </div>
          <div class="event-info">
            <span>🎫</span>
            <span>${event.available_seats} seats available (${event.total_seats} total)</span>
          </div>
          <div class="event-info">
            <span>💰</span>
            <span>${formatCurrency(event.price)}</span>
          </div>
          <p style="margin-top: 1rem; color: var(--text-light);">${event.description.substring(0, 100)}${event.description.length > 100 ? '...' : ''}</p>
          <div class="action-buttons">
            <button class="btn btn-primary" onclick="viewEventDetail('${event.id}')">View Details</button>
            ${currentUser ? `<button class="btn btn-secondary" onclick="bookTicket('${event.id}')">Book Ticket</button>` : '<a href="/login" class="btn btn-secondary">Login to Book</a>'}
          </div>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Failed to load events:', error);
    loadingContainer.innerHTML = '<p class="alert alert-error">Failed to load events</p>';
  }
}

async function viewEventDetail(eventId) {
  try {
    const response = await fetch(`/api/events/${eventId}`);
    const data = await response.json();
    const event = data.event;

    const modal = document.getElementById('eventDetailModal');
    const content = document.getElementById('eventDetailContent');

    content.innerHTML = `
      <h2>${event.title}</h2>
      <p style="color: var(--text-light); margin-bottom: 1rem;">Organized by ${event.organizer.name}</p>

      <div class="event-info">
        <span>📅</span>
        <span><strong>Date & Time:</strong> ${formatDate(event.event_date)} at ${formatTime(event.event_time)}</span>
      </div>
      <div class="event-info">
        <span>📍</span>
        <span><strong>Venue:</strong> ${event.venue}</span>
      </div>
      <div class="event-info">
        <span>🎫</span>
        <span><strong>Available Seats:</strong> ${event.available_seats} / ${event.total_seats}</span>
      </div>
      <div class="event-info">
        <span>💰</span>
        <span><strong>Price:</strong> ${formatCurrency(event.price)}</span>
      </div>

      <h3 style="margin-top: 1.5rem;">Description</h3>
      <p style="color: var(--text-light); line-height: 1.8;">${event.description}</p>

      <div class="action-buttons" style="margin-top: 1.5rem;">
        ${currentUser ? `<button class="btn btn-primary" onclick="bookTicket('${event.id}')">Book Ticket</button>` : '<a href="/login" class="btn btn-primary">Login to Book</a>'}
        <button class="btn btn-outline" onclick="closeEventDetail()">Close</button>
      </div>
    `;

    modal.classList.add('active');
  } catch (error) {
    console.error('Failed to load event details:', error);
    showAlert('Failed to load event details', 'error');
  }
}

function closeEventDetail() {
  const modal = document.getElementById('eventDetailModal');
  modal.classList.remove('active');
}

async function bookTicket(eventId) {
  if (!currentUser) {
    window.location.href = '/login';
    return;
  }

  if (!confirm('Do you want to book a ticket for this event?')) {
    return;
  }

  try {
    const response = await fetch('/api/tickets/book', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({ event_id: eventId })
    });

    const data = await response.json();

    if (response.ok) {
      showAlert('Ticket booked successfully!', 'success');
      closeEventDetail();
      loadEvents();
      setTimeout(() => {
        window.location.href = '/my-tickets';
      }, 1500);
    } else {
      showAlert(data.error || 'Failed to book ticket', 'error');
    }
  } catch (error) {
    console.error('Failed to book ticket:', error);
    showAlert('Failed to book ticket', 'error');
  }
}

loadEvents();
