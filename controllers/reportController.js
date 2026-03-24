import { supabase } from '../config/database.js';

export const getAdminDashboard = async (req, res) => {
  try {
    const { data: totalUsers, error: usersError } = await supabase
      .from('users')
      .select('role', { count: 'exact' });

    const { data: totalEvents, error: eventsError } = await supabase
      .from('events')
      .select('id', { count: 'exact' });

    const { data: totalTickets, error: ticketsError } = await supabase
      .from('tickets')
      .select('status', { count: 'exact' });

    const { data: transactions, error: transactionsError } = await supabase
      .from('transactions')
      .select('amount, payment_status');

    if (usersError || eventsError || ticketsError || transactionsError) {
      throw new Error('Failed to fetch dashboard data');
    }

    const usersByRole = totalUsers.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});

    const ticketsByStatus = totalTickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      return acc;
    }, {});

    const totalRevenue = transactions
      .filter(t => t.payment_status === 'completed')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    res.json({
      users: {
        total: totalUsers.length,
        byRole: usersByRole
      },
      events: {
        total: totalEvents.length
      },
      tickets: {
        total: totalTickets.length,
        byStatus: ticketsByStatus
      },
      revenue: {
        total: totalRevenue
      }
    });
  } catch (error) {
    console.error('Get admin dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

export const getEventReport = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (eventError || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { data: tickets, error: ticketsError } = await supabase
      .from('tickets')
      .select(`
        *,
        transaction:transactions(amount, payment_status)
      `)
      .eq('event_id', id);

    if (ticketsError) {
      throw ticketsError;
    }

    const { data: attendanceLogs, error: attendanceError } = await supabase
      .from('attendance_logs')
      .select('ticket_id')
      .in('ticket_id', tickets.map(t => t.id));

    if (attendanceError) {
      throw attendanceError;
    }

    const totalTicketsSold = tickets.length;
    const ticketsByStatus = tickets.reduce((acc, ticket) => {
      acc[ticket.status] = (acc[ticket.status] || 0) + 1;
      return acc;
    }, {});

    const totalRevenue = tickets
      .filter(t => t.transaction && t.transaction.payment_status === 'completed')
      .reduce((sum, t) => sum + parseFloat(t.transaction.amount), 0);

    const totalAttendance = attendanceLogs.length;

    res.json({
      event,
      statistics: {
        totalTicketsSold,
        ticketsByStatus,
        totalRevenue,
        totalAttendance,
        occupancyRate: ((totalTicketsSold / event.total_seats) * 100).toFixed(2),
        attendanceRate: totalTicketsSold > 0 ? ((totalAttendance / totalTicketsSold) * 100).toFixed(2) : 0
      }
    });
  } catch (error) {
    console.error('Get event report error:', error);
    res.status(500).json({ error: 'Failed to fetch event report' });
  }
};

export const getOrganizerReport = async (req, res) => {
  try {
    const organizer_id = req.session.userId;

    const { data: events, error: eventsError } = await supabase
      .from('events')
      .select('id, title, total_seats, available_seats, price')
      .eq('organizer_id', organizer_id);

    if (eventsError) {
      throw eventsError;
    }

    const eventIds = events.map(e => e.id);

    const { data: tickets, error: ticketsError } = await supabase
      .from('tickets')
      .select(`
        event_id,
        status,
        transaction:transactions(amount, payment_status)
      `)
      .in('event_id', eventIds);

    if (ticketsError) {
      throw ticketsError;
    }

    const eventStats = events.map(event => {
      const eventTickets = tickets.filter(t => t.event_id === event.id);
      const revenue = eventTickets
        .filter(t => t.transaction && t.transaction.payment_status === 'completed')
        .reduce((sum, t) => sum + parseFloat(t.transaction.amount), 0);

      return {
        id: event.id,
        title: event.title,
        totalSeats: event.total_seats,
        availableSeats: event.available_seats,
        ticketsSold: eventTickets.length,
        revenue,
        occupancyRate: ((eventTickets.length / event.total_seats) * 100).toFixed(2)
      };
    });

    const totalRevenue = eventStats.reduce((sum, stat) => sum + stat.revenue, 0);
    const totalTicketsSold = eventStats.reduce((sum, stat) => sum + stat.ticketsSold, 0);

    res.json({
      summary: {
        totalEvents: events.length,
        totalTicketsSold,
        totalRevenue
      },
      eventStats
    });
  } catch (error) {
    console.error('Get organizer report error:', error);
    res.status(500).json({ error: 'Failed to fetch organizer report' });
  }
};
