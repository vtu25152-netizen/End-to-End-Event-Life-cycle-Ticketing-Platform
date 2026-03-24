import { supabase } from '../config/database.js';
import QRCode from 'qrcode';
import crypto from 'crypto';

export const bookTicket = async (req, res) => {
  try {
    const { event_id } = req.body;
    const user_id = req.session.userId;

    if (!event_id) {
      return res.status(400).json({ error: 'Event ID is required' });
    }

    const { data: event, error: eventError } = await supabase
      .from('events')
      .select('*')
      .eq('id', event_id)
      .maybeSingle();

    if (eventError || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.available_seats <= 0) {
      return res.status(400).json({ error: 'No seats available' });
    }

    const { data: existingTicket } = await supabase
      .from('tickets')
      .select('id')
      .eq('event_id', event_id)
      .eq('user_id', user_id)
      .eq('status', 'active')
      .maybeSingle();

    if (existingTicket) {
      return res.status(400).json({ error: 'You already have a ticket for this event' });
    }

    const ticket_code = `TKT-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;

    const qrData = JSON.stringify({
      ticket_code,
      event_id,
      user_id,
      event_title: event.title
    });

    const qr_code_data = await QRCode.toDataURL(qrData);

    const { data: ticket, error: ticketError } = await supabase
      .from('tickets')
      .insert([{
        event_id,
        user_id,
        ticket_code,
        qr_code_data,
        status: 'active'
      }])
      .select()
      .single();

    if (ticketError) {
      throw ticketError;
    }

    const { data: transaction, error: transactionError } = await supabase
      .from('transactions')
      .insert([{
        ticket_id: ticket.id,
        amount: event.price,
        payment_status: 'completed'
      }])
      .select()
      .single();

    if (transactionError) {
      throw transactionError;
    }

    const { error: updateError } = await supabase
      .from('events')
      .update({ available_seats: event.available_seats - 1 })
      .eq('id', event_id);

    if (updateError) {
      throw updateError;
    }

    res.status(201).json({
      message: 'Ticket booked successfully',
      ticket,
      transaction
    });
  } catch (error) {
    console.error('Book ticket error:', error);
    res.status(500).json({ error: 'Failed to book ticket' });
  }
};

export const getUserTickets = async (req, res) => {
  try {
    const user_id = req.session.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select(`
        *,
        event:events(title, description, event_date, event_time, venue, price)
      `)
      .eq('user_id', user_id)
      .order('booking_date', { ascending: false });

    if (error) {
      throw error;
    }

    res.json({ tickets });
  } catch (error) {
    console.error('Get user tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};

export const getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.session.userId;

    const { data: ticket, error } = await supabase
      .from('tickets')
      .select(`
        *,
        event:events(title, description, event_date, event_time, venue, price),
        transaction:transactions(amount, payment_status, transaction_date)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.user_id !== user_id && req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this ticket' });
    }

    res.json({ ticket });
  } catch (error) {
    console.error('Get ticket error:', error);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
};

export const validateTicket = async (req, res) => {
  try {
    const { ticket_code } = req.body;

    if (!ticket_code) {
      return res.status(400).json({ error: 'Ticket code is required' });
    }

    const { data: ticket, error } = await supabase
      .from('tickets')
      .select(`
        *,
        event:events(title, event_date, event_time, venue),
        user:users(name, email)
      `)
      .eq('ticket_code', ticket_code)
      .maybeSingle();

    if (error || !ticket) {
      return res.status(404).json({ error: 'Invalid ticket code' });
    }

    if (ticket.status === 'cancelled') {
      return res.status(400).json({ error: 'Ticket has been cancelled' });
    }

    if (ticket.status === 'checked_in') {
      return res.status(400).json({ error: 'Ticket already checked in' });
    }

    const { error: updateError } = await supabase
      .from('tickets')
      .update({ status: 'checked_in' })
      .eq('id', ticket.id);

    if (updateError) {
      throw updateError;
    }

    const { error: logError } = await supabase
      .from('attendance_logs')
      .insert([{ ticket_id: ticket.id }]);

    if (logError) {
      throw logError;
    }

    res.json({
      message: 'Ticket validated successfully',
      ticket: {
        ...ticket,
        status: 'checked_in'
      }
    });
  } catch (error) {
    console.error('Validate ticket error:', error);
    res.status(500).json({ error: 'Failed to validate ticket' });
  }
};

export const cancelTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.session.userId;

    const { data: ticket, error: fetchError } = await supabase
      .from('tickets')
      .select('*, event:events(available_seats)')
      .eq('id', id)
      .maybeSingle();

    if (fetchError || !ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (ticket.user_id !== user_id && req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to cancel this ticket' });
    }

    if (ticket.status === 'cancelled') {
      return res.status(400).json({ error: 'Ticket already cancelled' });
    }

    if (ticket.status === 'checked_in') {
      return res.status(400).json({ error: 'Cannot cancel checked-in ticket' });
    }

    const { error: updateError } = await supabase
      .from('tickets')
      .update({ status: 'cancelled' })
      .eq('id', id);

    if (updateError) {
      throw updateError;
    }

    const { error: eventUpdateError } = await supabase
      .from('events')
      .update({ available_seats: ticket.event.available_seats + 1 })
      .eq('id', ticket.event_id);

    if (eventUpdateError) {
      throw eventUpdateError;
    }

    res.json({ message: 'Ticket cancelled successfully' });
  } catch (error) {
    console.error('Cancel ticket error:', error);
    res.status(500).json({ error: 'Failed to cancel ticket' });
  }
};
