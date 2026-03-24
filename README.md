# End-to-End Event Lifecycle & Ticketing Platform

A comprehensive full-stack web application for managing the complete lifecycle of events including user registration, event creation, ticket booking, QR-based validation, and analytics.

## Features

### User Management
- User registration and login with role-based access control
- Three user roles: Admin, Organizer, and Attendee
- Secure password encryption using bcrypt
- Session-based authentication

### Event Management
- Organizers can create, edit, and delete events
- Real-time seat availability tracking
- Event details include title, description, date, time, venue, capacity, and pricing
- Public event browsing for all users

### Ticket Booking & Payment
- Secure ticket booking system
- Mock payment integration
- Unique ticket code generation
- QR code generation for each ticket
- Automatic seat availability updates

### Entry Validation
- QR code-based ticket validation
- Attendance tracking and logging
- Ticket status management (active, checked_in, cancelled)

### Reporting & Analytics
- Admin dashboard with overall platform statistics
- Organizer dashboard with event performance metrics
- Revenue tracking and occupancy rates
- Attendance statistics

## Technology Stack

### Frontend
- HTML5
- CSS3 (Custom responsive design)
- Vanilla JavaScript (ES6+)
- Fetch API for backend communication

### Backend
- Node.js (v18+)
- Express.js (ES Modules)
- RESTful API architecture
- Session management with express-session

### Database
- Supabase (PostgreSQL)
- Row Level Security (RLS) policies
- Indexed tables for optimal performance

### Security
- bcrypt for password hashing
- Session-based authentication
- Role-based access control
- Input validation
- Secure API endpoints

## Project Structure

```
event-ticketing-platform/
├── config/
│   └── database.js           # Supabase configuration
├── controllers/
│   ├── authController.js     # Authentication logic
│   ├── eventController.js    # Event management logic
│   ├── ticketController.js   # Ticket booking & validation
│   └── reportController.js   # Analytics & reporting
├── middleware/
│   └── auth.js               # Authentication middleware
├── routes/
│   ├── authRoutes.js         # Authentication routes
│   ├── eventRoutes.js        # Event routes
│   ├── ticketRoutes.js       # Ticket routes
│   └── reportRoutes.js       # Report routes
├── public/
│   ├── css/
│   │   └── styles.css        # Application styles
│   ├── js/
│   │   ├── common.js         # Shared utilities
│   │   ├── auth.js           # Authentication logic
│   │   ├── dashboard.js      # Dashboard functionality
│   │   ├── events.js         # Events page logic
│   │   ├── tickets.js        # Tickets page logic
│   │   └── reports.js        # Reports page logic
│   ├── index.html            # Home page
│   ├── login.html            # Login page
│   ├── register.html         # Registration page
│   ├── dashboard.html        # Dashboard page
│   ├── events.html           # Events listing page
│   ├── my-tickets.html       # User tickets page
│   └── reports.html          # Reports & analytics page
├── server.js                 # Express server
├── package.json              # Dependencies
├── .env                      # Environment variables
└── README.md                 # This file
```

## Database Schema

### Tables

#### users
- id (UUID, Primary Key)
- name (Text)
- email (Text, Unique)
- password (Text, Hashed)
- role (Text: admin, organizer, attendee)
- created_at (Timestamp)

#### events
- id (UUID, Primary Key)
- organizer_id (UUID, Foreign Key)
- title (Text)
- description (Text)
- event_date (Date)
- event_time (Time)
- venue (Text)
- total_seats (Integer)
- available_seats (Integer)
- price (Decimal)
- created_at (Timestamp)

#### tickets
- id (UUID, Primary Key)
- event_id (UUID, Foreign Key)
- user_id (UUID, Foreign Key)
- ticket_code (Text, Unique)
- qr_code_data (Text)
- status (Text: active, checked_in, cancelled)
- booking_date (Timestamp)

#### transactions
- id (UUID, Primary Key)
- ticket_id (UUID, Foreign Key)
- amount (Decimal)
- payment_status (Text: pending, completed, failed)
- transaction_date (Timestamp)

#### attendance_logs
- id (UUID, Primary Key)
- ticket_id (UUID, Foreign Key)
- check_in_time (Timestamp)

## Installation & Setup

### Prerequisites
- Node.js v18 or higher
- npm (comes with Node.js)
- Supabase account (database is already configured)

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   The `.env` file is already configured with Supabase credentials:
   - PORT=3000
   - SESSION_SECRET (pre-configured)
   - VITE_SUPABASE_URL (pre-configured)
   - VITE_SUPABASE_ANON_KEY (pre-configured)

3. **Database Setup**
   The database schema is already created and configured with:
   - All required tables
   - Foreign key relationships
   - Row Level Security policies
   - Indexes for performance

4. **Start the Server**
   ```bash
   npm start
   ```

5. **Access the Application**
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Usage Guide

### For Attendees

1. **Registration**
   - Go to `/register`
   - Fill in your details
   - Select "Attendee" as account type

2. **Browse Events**
   - Visit `/events` to see all upcoming events
   - Click on any event to view details

3. **Book Tickets**
   - Login to your account
   - Select an event and click "Book Ticket"
   - Payment will be processed (mock payment)
   - QR code will be generated

4. **View Tickets**
   - Go to `/my-tickets` to see all your tickets
   - Each ticket has a unique QR code
   - Download or show QR code at venue

### For Organizers

1. **Registration**
   - Go to `/register`
   - Fill in your details
   - Select "Event Organizer" as account type

2. **Create Events**
   - Login and go to Dashboard
   - Click "Create Event"
   - Fill in event details
   - Set capacity and pricing

3. **Manage Events**
   - Edit event details
   - View ticket sales
   - Delete events if needed

4. **View Reports**
   - Go to `/reports` to see performance metrics
   - Track revenue and occupancy rates

### For Admins

1. **Login**
   - Admin accounts must be created via registration
   - Select "Admin" role during registration (for demo purposes)

2. **Dashboard**
   - View overall platform statistics
   - Monitor user distribution
   - Track total revenue

3. **Reports**
   - Access comprehensive analytics
   - View all events performance
   - Monitor ticket status

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - User login
- POST `/api/auth/logout` - User logout
- GET `/api/auth/session` - Get current session

### Events
- POST `/api/events` - Create event (Organizer only)
- GET `/api/events` - Get all events
- GET `/api/events/:id` - Get event by ID
- GET `/api/events/my-events` - Get organizer's events
- PUT `/api/events/:id` - Update event
- DELETE `/api/events/:id` - Delete event

### Tickets
- POST `/api/tickets/book` - Book a ticket
- GET `/api/tickets/my-tickets` - Get user's tickets
- GET `/api/tickets/:id` - Get ticket by ID
- POST `/api/tickets/validate` - Validate ticket QR code
- PUT `/api/tickets/:id/cancel` - Cancel ticket

### Reports
- GET `/api/reports/admin/dashboard` - Admin dashboard stats
- GET `/api/reports/event/:id` - Event-specific report
- GET `/api/reports/organizer/summary` - Organizer summary

## Security Features

1. **Password Security**
   - Passwords hashed with bcrypt (10 rounds)
   - Never stored in plain text

2. **Session Management**
   - Secure HTTP-only cookies
   - Session timeout after 24 hours
   - CSRF protection

3. **Role-Based Access Control**
   - Middleware protection on routes
   - Database-level RLS policies
   - Frontend route guards

4. **Input Validation**
   - Server-side validation
   - SQL injection prevention
   - XSS protection

5. **Database Security**
   - Row Level Security enabled
   - Indexed queries for performance
   - Foreign key constraints

## Testing

### Create Test Data

1. **Register Users**
   - Create an admin account
   - Create an organizer account
   - Create attendee accounts

2. **Create Events**
   - Login as organizer
   - Create multiple events with different dates

3. **Book Tickets**
   - Login as attendee
   - Book tickets for various events

4. **Test QR Validation**
   - Use ticket validation endpoint
   - Test with valid and invalid codes

## Development

### Run in Development Mode
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

## Troubleshooting

### Port Already in Use
If port 3000 is already in use, change the PORT in `.env`:
```
PORT=3001
```

### Database Connection Issues
- Verify Supabase credentials in `.env`
- Check internet connection
- Ensure Supabase project is active

### Session Issues
- Clear browser cookies
- Restart the server
- Check SESSION_SECRET in `.env`

## Future Enhancements

- Real payment gateway integration (Stripe, PayPal)
- Email notifications for bookings
- SMS notifications
- Mobile app version
- Advanced analytics with charts
- Event categories and search
- Multi-ticket booking
- Seat selection interface
- Review and rating system
- Social media integration

## License

This project is created for educational purposes.

## Support

For issues or questions, please refer to the documentation or create an issue in the project repository.
