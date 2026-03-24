import { supabase } from '../config/database.js';

export const createEvent = async (req, res) => {
  try {
    const { title, description, event_date, event_time, venue, total_seats, price } = req.body;
    const organizer_id = req.session.userId;

    if (!title || !description || !event_date || !event_time || !venue || !total_seats || price === undefined) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (total_seats <= 0 || price < 0) {
      return res.status(400).json({ error: 'Invalid seat count or price' });
    }

    const { data: event, error } = await supabase
      .from('events')
      .insert([{
        organizer_id,
        title,
        description,
        event_date,
        event_time,
        venue,
        total_seats: parseInt(total_seats),
        available_seats: parseInt(total_seats),
        price: parseFloat(price)
      }])
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.status(201).json({ message: 'Event created successfully', event });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ error: 'Failed to create event' });
  }
};

export const getAllEvents = async (req, res) => {
  try {
    const { data: events, error } = await supabase
      .from('events')
      .select(`
        *,
        organizer:users(name, email)
      `)
      .order('event_date', { ascending: true });

    if (error) {
      throw error;
    }

    res.json({ events });
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { id } = req.params;

    const { data: event, error } = await supabase
      .from('events')
      .select(`
        *,
        organizer:users(name, email)
      `)
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to fetch event' });
  }
};

export const getOrganizerEvents = async (req, res) => {
  try {
    const organizer_id = req.session.userId;

    const { data: events, error } = await supabase
      .from('events')
      .select('*')
      .eq('organizer_id', organizer_id)
      .order('event_date', { ascending: true });

    if (error) {
      throw error;
    }

    res.json({ events });
  } catch (error) {
    console.error('Get organizer events error:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};

export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, event_time, venue, total_seats, price } = req.body;
    const organizer_id = req.session.userId;

    const { data: existingEvent } = await supabase
      .from('events')
      .select('organizer_id, available_seats, total_seats')
      .eq('id', id)
      .maybeSingle();

    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existingEvent.organizer_id !== organizer_id && req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    const bookedSeats = existingEvent.total_seats - existingEvent.available_seats;
    const newAvailableSeats = parseInt(total_seats) - bookedSeats;

    if (newAvailableSeats < 0) {
      return res.status(400).json({ error: 'Cannot reduce seats below booked tickets' });
    }

    const { data: event, error } = await supabase
      .from('events')
      .update({
        title,
        description,
        event_date,
        event_time,
        venue,
        total_seats: parseInt(total_seats),
        available_seats: newAvailableSeats,
        price: parseFloat(price)
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw error;
    }

    res.json({ message: 'Event updated successfully', event });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ error: 'Failed to update event' });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const organizer_id = req.session.userId;

    const { data: existingEvent } = await supabase
      .from('events')
      .select('organizer_id')
      .eq('id', id)
      .maybeSingle();

    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existingEvent.organizer_id !== organizer_id && req.session.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);

    if (error) {
      throw error;
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ error: 'Failed to delete event' });
  }
};
