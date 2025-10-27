# Ticket Manager - Twig Version

A robust ticket management web application built with Twig templating engine and PHP.

## Features

- **Landing Page**: Hero section with wavy SVG background and decorative circles
- **Authentication**: Login/Signup with localStorage-based authentication
- **Dashboard**: Statistics overview with total, open, and resolved tickets
- **Ticket Management**: Full CRUD operations (Create, Read, Update, Delete)
- **Responsive Design**: Mobile-first approach with max-width 1440px container
- **Form Validation**: Client-side and server-side validation with error handling

## Technologies Used

- **Backend**: PHP 8.0+
- **Templating**: Twig 3.0
- **Styling**: Pure CSS with responsive grid layouts
- **Authentication**: localStorage with ticketapp_session key
- **Data Storage**: PHP Sessions
- **Validation**: JavaScript client-side and PHP server-side

## Setup Instructions

### Prerequisites
- PHP 8.0 or higher
- Composer
- Web server (Apache/Nginx) or PHP built-in server

### Installation

1. **Install Dependencies**
   ```bash
   composer install
   ```

2. **Start Development Server**
   ```bash
   php -S localhost:8000
   ```

3. **Access Application**
   Open your browser and navigate to `http://localhost:8000`

### For Apache/Nginx
- Point document root to the project root directory
- Ensure mod_rewrite is enabled for Apache
- The `.htaccess` file handles URL rewriting

## Usage

### Test Credentials
- **Email**: admin@test.com
- **Password**: password

### Application Flow
1. **Landing Page** (`/`) - Welcome page with app description
2. **Authentication** (`/auth/login`, `/auth/signup`) - User login/registration
3. **Dashboard** (`/dashboard`) - Overview statistics and quick actions
4. **Tickets** (`/tickets`) - Full ticket management interface

### Ticket Management
- **Create**: Fill out the form with title (required) and status (required)
- **View**: All tickets displayed in card format with status badges
- **Edit**: Click edit button to modify ticket details
- **Delete**: Click delete button with confirmation dialog
- **Status Options**: open (green), in_progress (amber), closed (gray)

## Design Features

### Layout Consistency
- **Max Width**: 1440px centered container
- **Hero Section**: Gradient background with wavy SVG bottom edge
- **Decorative Elements**: Circular overlays with transparency
- **Card Design**: Rounded corners, shadows, and proper spacing

### Responsive Behavior
- **Mobile**: Single column layout, stacked navigation
- **Tablet**: Adaptive grid layouts
- **Desktop**: Multi-column grids with optimal spacing

### Color Scheme
- **Primary**: #667eea (Purple-blue gradient)
- **Success**: #10b981 (Green for open tickets)
- **Warning**: #f59e0b (Amber for in-progress tickets)
- **Secondary**: #6b7280 (Gray for closed tickets)

## Security Features

- **localStorage Authentication**: Uses ticketapp_session key for token storage
- **Route Protection**: Dashboard and tickets require authentication
- **Form Validation**: Both client-side and server-side validation
- **Session Management**: PHP sessions for server-side data storage

## File Structure

```
├── templates/
│   ├── base.twig           # Base template with layout and styling
│   ├── landing.twig        # Landing page template
│   ├── login.twig          # Login form template
│   ├── signup.twig         # Registration form template
│   ├── dashboard.twig      # Dashboard with statistics
│   ├── tickets.twig        # Ticket management interface
│   └── edit-ticket.twig    # Edit ticket form
├── vendor/                 # Composer dependencies
├── index.php              # Main application entry point
├── .htaccess              # URL rewriting rules
├── composer.json          # PHP dependencies
└── README.md             # This file
```

## API Endpoints

- `GET /` - Landing page
- `GET /auth/login` - Login form
- `POST /auth/login` - Process login
- `GET /auth/signup` - Registration form
- `POST /auth/signup` - Process registration
- `GET /dashboard` - Dashboard (protected)
- `GET /tickets` - Ticket management (protected)
- `POST /tickets` - Create new ticket (protected)
- `GET /tickets/{id}/edit` - Edit ticket form (protected)
- `POST /tickets/{id}/edit` - Update ticket (protected)
- `POST /tickets/{id}/delete` - Delete ticket (protected)
- `GET /auth/logout` - Logout and clear session

## Accessibility Features

- **Semantic HTML**: Proper heading hierarchy and form labels
- **Keyboard Navigation**: All interactive elements are keyboard accessible
- **Color Contrast**: Sufficient contrast ratios for text readability
- **Focus States**: Visible focus indicators for form elements
- **Screen Reader Support**: Proper ARIA labels and descriptions

## Authentication System

- **localStorage Key**: `ticketapp_session`
- **Token Format**: `ticketapp_token_[timestamp]`
- **Session Protection**: Routes check for valid authentication
- **Automatic Redirect**: Unauthorized access redirects to login

## Known Limitations

- **Data Persistence**: Uses session storage (data lost on session end)
- **Single User**: Designed for demonstration with test credentials
- **File Uploads**: Not implemented in this version
- **Email Notifications**: Not included in this implementation

## Development Notes

- **Session Storage**: Tickets stored in `$_SESSION['tickets']` array
- **Authentication**: Mock authentication with localStorage integration
- **Validation**: JavaScript client-side + PHP server-side validation
- **Error Handling**: Consistent error messages and toast notifications

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

This project is created for educational purposes as part of the HNG Frontend Stage 2 challenge.