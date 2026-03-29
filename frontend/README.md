# 🏢 Flat Rental Platform - Frontend Application

> A modern, responsive, and highly interactive Single Page Application (SPA) for a real estate platform. Built with React, Vite, and React Query, featuring real-time chat, optimistic UI updates, and advanced state management.

## ✨ Key Features

- **⚡ Blazing Fast Data Fetching:** Utilizes `@tanstack/react-query` for intelligent caching, background data fetching, and optimistic UI updates.
- **💬 Real-Time Chat & Notifications:** Bidirectional WebSocket connection (`socket.io-client`) for instant messaging between tenants and landlords, plus real-time toast notifications.
- **🔐 Bulletproof Authentication:** Secure JWT-based auth flow. Features a custom Axios interceptor that automatically handles 401 errors and silently refreshes the access token using HTTP-only cookies without interrupting the user experience.
- **🎨 Smart UI & UX:** - Debounced search filters to minimize API calls.
  - Custom `SmartImage` component with progressive loading, BlurHash fallbacks, and error handling.
  - Skeleton loaders for smooth transitions.
- **🛡️ Role-Based Routing:** Protected routes tailored for `USER` and `ADMIN` roles, preventing unauthorized access to specific pages and components.

## 🛠️ Tech Stack

- **Core:** React 18, Vite, React Router DOM v6
- **State & Data Fetching:** TanStack React Query v5
- **Real-Time:** Socket.io Client
- **HTTP Client:** Axios
- **Styling & UI:** Custom CSS, React Hot Toast (Notifications)
- **Icons:** SVG/Emojis

## 📁 Project Structure

```text
frontend/
├── src/
│   ├── components/      # Reusable generic UI components (Layout, Navbar, Skeletons)
│   ├── context/         # Global State (AuthContext, SocketContext, NotificationContext)
│   ├── flats/           # Feature-based module for Flats (Components, Pages)
│   ├── hooks/           # Custom React hooks (e.g., useDebounce)
│   ├── pages/           # High-level route pages (Dashboard, Profile, AdminUsers)
│   ├── services/        # API communication layer (Axios instance, endpoints)
│   └── utils/           # Helper functions (Storage, Image handling)
├── App.jsx              # Main application router and context providers
└── main.jsx             # React entry point
```

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- Backend API running locally or remotely.

### 1. Clone and Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Variables

Create a `.env` file in the root of the `frontend` directory:

```env
# The base URL for the Backend REST API
VITE_API_URL=http://localhost:3000/api

# The URL for the WebSocket Server
VITE_SOCKET_URL=http://localhost:3000

# The base URL for the Cloud Storage or Local Images Bucket
VITE_STORAGE_URL=http://localhost:9000/flats-images
```

### 3. Run the Development Server

```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

## 🧠 Architectural Highlights (For Reviewers)

- **AuthContext & Axios Interceptor:** The app maintains session state elegantly. If an Access Token expires, the Axios response interceptor intercepts the `401` error, queues pending requests, requests a new token using the Refresh Token, and replays the queued requests.
- **Socket & Notification Contexts:** The `SocketContext` maintains a single persistent connection, automatically authenticating with the JWT. The `NotificationContext` listens globally for `NEW_MESSAGE` and `IMAGE_PROCESSED` events, invalidating specific React Query caches to trigger automatic UI repaints without manual re-fetching.
- **Aggressive Browser Cache Prevention:** To prevent browsers from aggressively caching sensitive GET requests (like profiles), a timestamp-based cache buster (`_t=Date.now()`) is automatically injected into all GET requests via the Axios request interceptor.

---
*Built by Ricardo Vinagre*