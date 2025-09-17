# AI Sports Frontend

React frontend for the AI-Powered Sports Talent Ecosystem.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The app will run on `http://localhost:5173`

## Features

### Authentication
- Login/Signup forms with validation
- JWT token management
- Automatic redirection based on user roles

### Role-Based Dashboards

#### Athlete Dashboard
- Upload training videos
- Add performance metrics (Speed, Stamina, Strength)
- View performance trends with charts
- View feedback from coaches

#### Coach Dashboard
- View list of all athletes
- Access athlete performance data
- Provide feedback on performances
- Monitor athlete progress

#### Admin Dashboard
- User management (view, edit roles, delete)
- Platform analytics with charts
- User distribution visualization
- Performance data overview

## Project Structure

```
src/
├── components/
│   ├── Navbar.jsx          # Navigation bar with logout
│   └── PrivateRoute.jsx    # Protected route wrapper
├── context/
│   └── AuthContext.jsx     # Authentication context
├── pages/
│   ├── Login.jsx           # Login page
│   ├── Signup.jsx          # Signup page
│   ├── AthleteDashboard.jsx
│   ├── CoachDashboard.jsx
│   ├── AdminDashboard.jsx
│   └── Unauthorized.jsx    # Access denied page
├── App.jsx                 # Main app component
├── main.jsx               # App entry point
└── index.css              # Global styles with Tailwind
```

## Dependencies

### Core
- **React 18** - UI library
- **React Router DOM** - Client-side routing
- **Vite** - Build tool and dev server

### UI & Styling
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Chart library for data visualization

### HTTP & Authentication
- **Axios** - HTTP client
- **JWT-Decode** - JWT token decoding

## Configuration

### Tailwind CSS
Configured in `tailwind.config.js` with custom primary color palette.

### Vite
Configured in `vite.config.js` to run on port 5173.

## API Integration

The frontend communicates with the backend API at `http://localhost:5000`.

### Authentication Flow
1. User logs in/signs up
2. JWT token stored in localStorage
3. Token included in Axios requests via interceptor
4. Token decoded to get user info and role

### Protected Routes
Routes are protected based on user roles:
- `/athlete/dashboard` - Athletes only
- `/coach/dashboard` - Coaches only  
- `/admin/dashboard` - Admins only

## Charts & Visualization

Uses Recharts library for:
- Line charts showing performance trends (Athlete Dashboard)
- Bar charts for performance data (Admin Dashboard)
- Pie charts for user role distribution (Admin Dashboard)

## Build & Deployment

Build for production:
```bash
npm run build
```

The build output will be in the `dist/` directory.

## Development

### Adding New Pages
1. Create component in `src/pages/`
2. Add route in `App.jsx`
3. Use `PrivateRoute` wrapper if authentication required

### Adding New Components
1. Create component in `src/components/`
2. Import and use in relevant pages

### State Management
Uses React Context API for authentication state. Add new contexts in `src/context/` as needed.

## Styling

Uses Tailwind CSS utility classes. Common patterns:
- `bg-white rounded-lg shadow p-6` for cards
- `text-gray-900 font-semibold` for headings
- `bg-primary-600 hover:bg-primary-700 text-white` for buttons
