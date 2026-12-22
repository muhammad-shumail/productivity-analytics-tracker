# Productivity Analytics Tracker

A comprehensive web application for tracking tasks, analyzing productivity patterns, and visualizing time management data.

## Features

### 🕒 Task & Time Tracking
- Add, edit, and delete tasks with time tracking
- Categorize tasks (Work, Study, Exercise, Personal, Other)
- Date-based task organization
- Intuitive time input (hours and minutes)

### 📊 Visual Analytics
- **Daily Time Chart**: Line chart showing time spent over the last 7 days
- **Category Breakdown**: Doughnut chart displaying time distribution by category
- **Weekly Overview**: Stacked bar chart comparing categories across the week
- Interactive charts with hover tooltips and legends

### 📤 Data Export
- Export all task data to CSV format
- Includes task name, time spent, category, and date
- Timestamped filename for easy organization

### 🎨 UI/UX Features
- **Dark/Light Theme**: Toggle between themes with localStorage persistence
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Dashboard Stats**: Quick overview cards showing key metrics
- **Smooth Animations**: Polished transitions and hover effects
- **Confirmation Dialogs**: Safe task deletion with confirmation modals

### 💾 Data Persistence
- All data stored in localStorage
- Zustand state management with automatic persistence
- Sample data included for immediate demo experience

## Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **State Management**: Zustand with persistence middleware
- **Charts**: Chart.js with react-chartjs-2
- **Styling**: TailwindCSS with custom design system
- **Icons**: Lucide React
- **Storage**: localStorage (no backend required)

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. Clone or download the project files
2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Run the development server:
\`\`\`bash
npm run dev
\`\`\`

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## Project Structure

\`\`\`
├── app/
│   ├── globals.css          # Global styles and Tailwind config
│   ├── layout.tsx           # Root layout component
│   └── page.tsx             # Main application entry point
├── components/
│   ├── ui/                  # Reusable UI components
│   ├── charts/              # Chart components
│   │   ├── time-chart.tsx   # Daily time tracking line chart
│   │   ├── category-chart.tsx # Category breakdown doughnut chart
│   │   └── weekly-chart.tsx # Weekly comparison bar chart
│   ├── dashboard.tsx        # Main dashboard layout
│   ├── header.tsx           # Top navigation bar
│   ├── sidebar.tsx          # Left navigation sidebar
│   ├── task-form.tsx        # Add/edit task modal
│   ├── task-list.tsx        # Task list with CRUD operations
│   ├── stats-cards.tsx      # Dashboard statistics cards
│   └── confirm-dialog.tsx   # Confirmation modal
├── stores/
│   ├── task-store.ts        # Zustand store for task management
│   └── theme-store.ts       # Zustand store for theme management
├── utils/
│   └── export.ts            # CSV export utility
└── package.json
\`\`\`

## Usage

### Adding Tasks
1. Click the "Add Task" button in the sidebar
2. Fill in task name, time spent, category, and date
3. Click "Add Task" to save

### Viewing Analytics
- **Dashboard**: Overview with stats cards and recent tasks
- **Charts**: Visual representation of your productivity data
- **Time Tracking**: Daily, weekly, and category-based insights

### Exporting Data
- Click the "Export CSV" button in the header
- File will be downloaded with timestamp in filename
- Includes all task data in spreadsheet format

### Theme Toggle
- Click the sun/moon icon in the header to switch themes
- Preference is automatically saved and persists across sessions

## Sample Data

The application includes sample tasks to demonstrate features:
- Frontend Development (Work) - 3h
- React Tutorial (Study) - 2h  
- Morning Workout (Exercise) - 1h
- Code Review (Work) - 1h 30m
- Reading (Personal) - 45m

## Customization

### Adding New Categories
Edit the category options in `stores/task-store.ts`:

\`\`\`typescript
category: 'Work' | 'Study' | 'Exercise' | 'Personal' | 'Other' | 'YourNewCategory'
\`\`\`

### Modifying Chart Colors
Update colors in chart components (`components/charts/`):

\`\`\`typescript
const colors = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#6B7280']
\`\`\`

### Customizing Themes
Modify CSS variables in `app/globals.css` for custom color schemes.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## License

MIT License - feel free to use this project for personal or commercial purposes.
