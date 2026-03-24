# Quick Setup Instructions

## Getting Started in 3 Easy Steps

### Step 1: Install Dependencies (Already Done!)
The project dependencies are already installed.

### Step 2: Start the Server
```bash
npm start
```

The server will start on http://localhost:3000

### Step 3: Create Your First User

1. **Open your browser** and go to http://localhost:3000
2. **Click "Register"** in the navigation
3. **Fill in the registration form:**
   - Full Name: Your name
   - Email: Your email
   - Password: Your password (minimum 6 characters)
   - Account Type: Choose from:
     - **Attendee** - Browse and book event tickets
     - **Event Organizer** - Create and manage events
     - **Admin** - Access to all platform features and analytics

4. **Click "Register"** and you'll be redirected to login

## User Workflow Examples

### As an Attendee:
1. Register/Login
2. Go to "Events" page
3. Browse available events
4. Click "Book Ticket" on any event
5. View your tickets in "My Tickets"
6. See your QR code for entry validation

### As an Organizer:
1. Register/Login with "Event Organizer" role
2. Go to "Dashboard"
3. Click "Create Event"
4. Fill in event details (title, date, venue, seats, price)
5. View reports and analytics in "Reports"
6. Edit or delete events from your dashboard

### As an Admin:
1. Register/Login with "Admin" role
2. View overall platform statistics in Dashboard
3. Access comprehensive reports
4. Monitor all events and users

## Test the Application

### Create Sample Events
1. Register as an organizer
2. Create 2-3 events with different dates
3. Set different prices and capacities

### Book Tickets
1. Register as an attendee
2. Browse events and book tickets
3. View your tickets and QR codes

### Check Analytics
1. Login as organizer or admin
2. View reports to see ticket sales, revenue, and occupancy rates

## API Testing

You can also test the API directly using curl or Postman:

### Register a User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "attendee"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }' \
  -c cookies.txt
```

### Get All Events
```bash
curl http://localhost:3000/api/events
```

### Create Event (Organizer only)
```bash
curl -X POST http://localhost:3000/api/events \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "title": "Tech Conference 2024",
    "description": "Annual technology conference",
    "event_date": "2024-12-15",
    "event_time": "09:00",
    "venue": "Convention Center",
    "total_seats": 500,
    "price": 99.99
  }'
```

## Troubleshooting

### Server Won't Start
- Check if port 3000 is available
- Try changing PORT in .env file
- Run `npm install` again

### Can't Login
- Make sure you registered first
- Check your email and password
- Clear browser cookies and try again

### Events Not Showing
- Make sure events are created with future dates
- Refresh the page
- Check browser console for errors

## Project Features Checklist

- [x] User Registration & Login
- [x] Role-based Access Control (Admin, Organizer, Attendee)
- [x] Password Encryption (bcrypt)
- [x] Session Management
- [x] Event Creation & Management
- [x] Real-time Seat Availability
- [x] Ticket Booking System
- [x] QR Code Generation
- [x] Payment Processing (Mock)
- [x] Ticket Validation
- [x] Entry Validation System
- [x] Attendance Tracking
- [x] Admin Dashboard
- [x] Organizer Dashboard
- [x] Attendee Dashboard
- [x] Reports & Analytics
- [x] Revenue Tracking
- [x] Responsive UI Design
- [x] RESTful API Architecture
- [x] Supabase Database Integration
- [x] Three-Tier Architecture

## Need Help?

Refer to the complete README.md for detailed documentation on:
- Full API documentation
- Database schema details
- Security features
- Advanced features
- Troubleshooting guide

Enjoy using the Event Ticketing Platform!
