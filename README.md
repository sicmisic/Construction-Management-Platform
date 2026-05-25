# Construction Management Platform

A modern, feature-rich construction project management application built with Angular 19. This is a **frontend-only** demonstration with a fully simulated backend that provides a realistic user experience through mock data, localStorage persistence, and real-time updates.

## 🚀 Live Demo

Run the project locally:
```bash
cd construction-platform
npm install
npm start
```

Visit **http://localhost:4200** in your browser.

## 🔐 Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| admin@site.com | 1234 | Admin |
| pm@site.com | 1234 | Project Manager |
| engineer@site.com | 1234 | Engineer |

## ✨ Features

### Core Functionality
- **Mock Authentication** - Complete auth system with login/register, JWT-style sessions, and role-based access
- **Project Management** - Create, read, update, delete projects with detailed tracking
- **Task Management** - Kanban board with drag-and-drop functionality (todo → in progress → review → done)
- **Resource Management** - Track workers, machines, and vehicles with availability status
- **Real-time Simulation** - Auto-updating data every 10 seconds (task progress, notifications, activity feed)
- **Dashboard** - Overview cards, active projects, activity feed with live updates
- **Analytics** - Project charts, budget tracking, and performance metrics
- **Schedule/Timeline** - Gantt-style view with progress bars and date ranges
- **Notifications** - Real-time notification system with unread badges
- **Settings** - User profile management and preferences

### Technical Features
- **No Backend Required** - All data simulated with in-memory storage + localStorage persistence
- **Realistic API Delays** - 800ms simulated network latency for authentic feel
- **RxJS Observables** - Reactive data flow throughout the application
- **Angular Material** - Professional UI components and design system
- **Responsive Design** - Mobile-friendly layouts with collapsible sidebar
- **Route Guards** - Protected routes with authentication checks
- **Seed Data** - Pre-populated with 5 projects, 12 tasks, 10 resources, and notifications

## 🎨 Design System

**Colors:**
- Primary: `#FF6A00` (Orange)
- Dark Blue: `#1E2A38`
- Background: `#f5f7fa`
- Card gradients and smooth animations

**UI/UX:**
- Inspired by Jira + Monday.com + Procore
- Card-based layouts
- Status chips and badges
- Progress bars and circular progress indicators
- Smooth transitions and hover effects
- Custom scrollbars

## 📁 Project Structure

```
construction-platform/src/app/
├── core/
│   ├── guards/
│   │   └── auth.guard.ts          # Route protection
│   ├── models/
│   │   ├── user.model.ts          # User & AuthSession interfaces
│   │   ├── project.model.ts       # Project interface
│   │   ├── task.model.ts          # Task interface (Kanban)
│   │   ├── resource.model.ts      # Resource interface
│   │   └── notification.model.ts  # Notification & Activity interfaces
│   └── services/
│       ├── mock-database.service.ts      # In-memory DB + localStorage
│       ├── auth.service.ts               # Authentication logic
│       ├── fake-api.service.ts           # Simulated API with delays
│       └── realtime-simulation.service.ts # Auto-updates every 10s
├── features/
│   ├── auth/
│   │   ├── login.component.ts
│   │   └── register.component.ts
│   ├── dashboard/
│   │   └── dashboard.component.ts
│   ├── projects/
│   │   ├── projects-list.component.ts
│   │   └── project-detail.component.ts   # Kanban board
│   ├── tasks/
│   │   └── tasks.component.ts
│   ├── resources/
│   │   └── resources.component.ts
│   ├── schedule/
│   │   └── schedule.component.ts
│   ├── analytics/
│   │   └── analytics.component.ts
│   └── settings/
│       └── settings.component.ts
├── layout/
│   ├── main-layout.component.ts
│   ├── navbar.component.ts        # Search, notifications, clock
│   └── sidebar.component.ts       # Collapsible navigation
└── app.routes.ts                  # Complete routing config
```

## 🛠️ Tech Stack

- **Angular 19** - Latest Angular with standalone components
- **TypeScript** - Strict typing enabled
- **RxJS** - Reactive programming with Observables
- **Angular Material 19** - UI component library
- **Angular CDK 19** - Drag & Drop for Kanban
- **SCSS** - Styling with variables and mixins
- **localStorage** - Client-side data persistence

## 📋 Available Routes

| Route | Description | Auth Required |
|-------|-------------|---------------|
| `/login` | Login page | No |
| `/register` | Registration page | No |
| `/dashboard` | Main dashboard | Yes |
| `/projects` | Projects list view | Yes |
| `/projects/:id` | Project detail with Kanban | Yes |
| `/tasks` | All tasks view | Yes |
| `/resources` | Resource management | Yes |
| `/schedule` | Timeline/Gantt view | Yes |
| `/analytics` | Charts and metrics | Yes |
| `/settings` | User settings | Yes |

## 🔄 Real-time Simulation

The app simulates real-time updates every 10 seconds:
- Task progress increments randomly
- New activity feed items appear
- New notifications are generated
- Project statuses update dynamically

## 📦 Mock Data

### Pre-seeded Projects:
1. Downtown Office Complex (65% complete)
2. Highway Bridge Repair (42% complete)
3. Residential Complex Phase 2 (88% complete)
4. Industrial Warehouse (15% complete)
5. Shopping Mall Renovation (53% complete)

### Pre-seeded Tasks:
- 12 tasks across different projects
- Kanban statuses: todo, in_progress, review, done
- Task types: Design, Foundation, Framing, MEP, Inspection, etc.

### Pre-seeded Resources:
- Workers: John Smith, Sarah Johnson, Mike Brown, etc.
- Machines: Excavator, Crane, Concrete Mixer, Bulldozer
- Vehicles: Dump Truck, Pickup Truck

## 🚧 Development

```bash
# Install dependencies
npm install

# Start dev server (http://localhost:4200)
npm start

# Build for production
npm run build

# Run tests
npm test
```

## 📝 Notes

- All data resets on page refresh unless saved to localStorage
- Mock authentication accepts any password for demo users
- No actual API calls or backend servers required
- Perfect for frontend demonstrations and prototyping

## 🎯 Use Cases

- Frontend portfolio showcase
- Angular learning/teaching project
- UI/UX prototype for construction management
- Mock data demonstration
- Offline-first application example

## 📄 License

MIT License - Feel free to use for learning and demonstration purposes.

You can also use this project as a starting point for your own project or school/uni projects that require a realistic frontend with mock data built with Angular.

Feel free to fork the repository, or clone it and customize it as needed!

PS: Remember to change it a bit in case you are showing it as a school/uni project, so no inconveniences happen during exams ;).

## LINK:
Deployed on Vercel:
https://constructiq-demo.vercel.app/