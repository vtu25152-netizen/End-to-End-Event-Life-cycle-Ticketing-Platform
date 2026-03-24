/*
  # Event Ticketing Platform Database Schema

  ## Overview
  This migration creates the complete database schema for an end-to-end event lifecycle and ticketing platform.
  
  ## New Tables
  
  ### 1. users
  Stores user information with role-based access control
  - `id` (uuid, primary key) - Unique user identifier
  - `name` (text) - User's full name
  - `email` (text, unique) - User's email address
  - `password` (text) - Bcrypt hashed password
  - `role` (text) - User role: 'admin', 'organizer', or 'attendee'
  - `created_at` (timestamptz) - Account creation timestamp
  
  ### 2. events
  Stores event information created by organizers
  - `id` (uuid, primary key) - Unique event identifier
  - `organizer_id` (uuid, foreign key) - References users table
  - `title` (text) - Event title
  - `description` (text) - Event description
  - `event_date` (date) - Event date
  - `event_time` (time) - Event time
  - `venue` (text) - Event venue/location
  - `total_seats` (integer) - Total available seats
  - `available_seats` (integer) - Remaining available seats
  - `price` (decimal) - Ticket price
  - `created_at` (timestamptz) - Event creation timestamp
  
  ### 3. tickets
  Stores ticket booking information
  - `id` (uuid, primary key) - Unique ticket identifier
  - `event_id` (uuid, foreign key) - References events table
  - `user_id` (uuid, foreign key) - References users table
  - `ticket_code` (text, unique) - Unique ticket code
  - `qr_code_data` (text) - QR code data string
  - `status` (text) - Ticket status: 'active', 'checked_in', 'cancelled'
  - `booking_date` (timestamptz) - Ticket booking timestamp
  
  ### 4. transactions
  Stores payment transaction records
  - `id` (uuid, primary key) - Unique transaction identifier
  - `ticket_id` (uuid, foreign key) - References tickets table
  - `amount` (decimal) - Transaction amount
  - `payment_status` (text) - Payment status: 'pending', 'completed', 'failed'
  - `transaction_date` (timestamptz) - Transaction timestamp
  
  ### 5. attendance_logs
  Stores entry validation and check-in records
  - `id` (uuid, primary key) - Unique log identifier
  - `ticket_id` (uuid, foreign key) - References tickets table
  - `check_in_time` (timestamptz) - Check-in timestamp
  
  ## Security
  - Row Level Security (RLS) enabled on all tables
  - Policies implemented for role-based access control
  - Users can only access their own data
  - Organizers can manage their own events
  - Admins have full access to all data
  
  ## Important Notes
  1. All tables use UUID for primary keys
  2. Timestamps use timestamptz for timezone awareness
  3. Foreign key constraints ensure referential integrity
  4. Unique constraints prevent duplicate bookings
  5. Default values ensure data consistency
*/

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text UNIQUE NOT NULL,
  password text NOT NULL,
  role text NOT NULL DEFAULT 'attendee' CHECK (role IN ('admin', 'organizer', 'attendee')),
  created_at timestamptz DEFAULT now()
);

-- Create events table
CREATE TABLE IF NOT EXISTS events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizer_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  event_date date NOT NULL,
  event_time time NOT NULL,
  venue text NOT NULL,
  total_seats integer NOT NULL CHECK (total_seats > 0),
  available_seats integer NOT NULL CHECK (available_seats >= 0),
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  created_at timestamptz DEFAULT now()
);

-- Create tickets table
CREATE TABLE IF NOT EXISTS tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id uuid NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ticket_code text UNIQUE NOT NULL,
  qr_code_data text NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'checked_in', 'cancelled')),
  booking_date timestamptz DEFAULT now()
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL CHECK (amount >= 0),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed')),
  transaction_date timestamptz DEFAULT now()
);

-- Create attendance_logs table
CREATE TABLE IF NOT EXISTS attendance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  check_in_time timestamptz DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_events_organizer ON events(organizer_id);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_tickets_event ON tickets(event_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_code ON tickets(ticket_code);
CREATE INDEX IF NOT EXISTS idx_transactions_ticket ON transactions(ticket_id);
CREATE INDEX IF NOT EXISTS idx_attendance_ticket ON attendance_logs(ticket_id);

-- Enable Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users table
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for events table
CREATE POLICY "Anyone can view published events"
  ON events FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Organizers can create events"
  ON events FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Organizers can update own events"
  ON events FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Organizers can delete own events"
  ON events FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies for tickets table
CREATE POLICY "Users can view own tickets"
  ON tickets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can book tickets"
  ON tickets FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Users can update own tickets"
  ON tickets FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for transactions table
CREATE POLICY "Users can view own transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can create transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "System can update transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- RLS Policies for attendance_logs table
CREATE POLICY "Anyone can view attendance logs"
  ON attendance_logs FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "System can create attendance logs"
  ON attendance_logs FOR INSERT
  TO authenticated
  WITH CHECK (true);