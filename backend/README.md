# 🏢 Flat Rental Platform - Backend API

> A robust, scalable, and feature-rich RESTful API for a real estate/flat rental platform. Built with Node.js, Express, TypeScript, and Prisma, featuring real-time bidirectional communication and background task processing.

## ✨ Key Features

- **🔐 Advanced Authentication & Authorization:** JWT-based auth with short-lived Access Tokens and HTTP-only Refresh Tokens for enhanced security. Role-Based Access Control (RBAC) supporting `USER` and `ADMIN` roles.
- **🏠 Flat Management & Search:** Complete CRUD for property listings. Includes advanced filtering (price, area, city, amenities) and sorting capabilities.
- **💬 Real-Time Messaging:** Built-in chat system between tenants and owners. Features real-time notifications powered by **Socket.io**.
- **🖼️ Asynchronous Image Processing:** Image uploads are offloaded to background worker queues using **Redis** and **BullMQ**. Images are automatically resized (thumbnails, medium, large), converted to WebP via **Sharp**, and a BlurHash is generated for progressive loading placeholders.
- **☁️ Flexible Storage Providers:** Strategy pattern implemented for storage, easily toggling between Local File System and Cloud Storage (AWS S3 / MinIO).
- **🛡️ Security:** Rate limiting, Helmet, CORS correctly configured, and strict request payload validation using **Zod**.

## 🛠️ Tech Stack & Architecture

- **Runtime & Framework:** Node.js, Express.js
- **Language:** TypeScript
- **Database & ORM:** PostgreSQL, Prisma ORM
- **Caching & Queues:** Redis, BullMQ
- **Real-Time:** Socket.io
- **Image Processing:** Sharp, Blurhash
- **Validation:** Zod
- **Architecture Pattern:** N-Tier Architecture (Controllers, Services, Repositories) with Dependency Injection.

## 📁 Project Structure

* `src/config/` - Setup for Prisma, Redis, S3, Constants, and DI Container
* `src/controllers/` - Request handlers (HTTP layer)
* `src/jobs/` - Cron jobs (e.g., Expired Token cleanup)
* `src/mappers/` - Data transformation (DTOs)
* `src/middlewares/` - Auth, Roles, Upload, Rate Limiting, and Error handling
* `src/providers/` - External integrations (Storage, Hashing, Tokens)
* `src/queues/` - BullMQ queue definitions
* `src/repositories/` - Database access layer (Prisma wrappers)
* `src/routes/` - Express route definitions
* `src/schemas/` - Zod validation schemas
* `src/services/` - Core business logic
* `src/workers/` - Background workers for queue processing
* `server.ts` - Application entry point

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [PostgreSQL](https://www.postgresql.org/)
- [Redis](https://redis.io/) (Required for background jobs and queues)

### 1. Clone the repository and install dependencies

```bash
cd backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory based on the following configuration. *(Never commit your actual credentials)*:

```env
# Server
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/flat_db?schema=public"

# Redis (Queues)
REDIS_HOST=localhost
REDIS_PORT=6379

# Security & JWT (Must be Base64 encoded RSA keys)
JWT_PRIVATE_KEY_BASE64="your_base64_private_key"
JWT_PUBLIC_KEY_BASE64="your_base64_public_key"
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"
SALT_ROUNDS=10

# Storage (S3 / MinIO)
USE_CLOUD=false
AWS_REGION=us-east-1
AWS_S3_ENDPOINT=http://localhost:9000
AWS_S3_BUCKET=flats-images
AWS_ACCESS_KEY_ID=minioadmin
AWS_SECRET_ACCESS_KEY=minioadmin
```

### 3. Database Setup (Prisma)

```bash
# Generate Prisma Client
npx prisma generate

# Apply migrations to the database
npx prisma db push
```

### 4. Run the Application

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

## 📡 API Endpoints Overview

*Note: Most endpoints require a Bearer Token in the `Authorization` header.*

### Authentication (`/api/auth`)
- `POST /register` - Register a new user
- `POST /login` - Authenticate and get tokens (Sets HTTP-only refresh cookie)
- `POST /refresh` - Refresh access token using cookie
- `POST /logout` - Revoke tokens and clear cookies

### Flats (`/api/flats`)
- `GET /` - List flats (supports pagination, filtering, and sorting)
- `GET /:id` - Get flat details
- `POST /` - Create a new flat ad
- `PATCH /:id` - Update flat details
- `DELETE /:id` - Soft delete a flat
- `POST /:id/images` - Upload images (processed in background)
- `POST /:flatId/favorite` - Add to favorites
- `DELETE /:flatId/favorite` - Remove from favorites

### Messages (`/api/messages`)
- `GET /threads` - Get user's inbox
- `GET /:threadId/messages` - Get messages from a specific thread
- `POST /:flatId/init` - Start a new conversation with a flat owner
- `POST /:threadId/reply` - Reply to an existing thread

### Users (`/api/users`)
- `GET /me` - Get current user profile
- `PATCH /me` - Update profile data
- `PATCH /me/password` - Change password
- `GET /` - List all users *(Admin Only)*

## 🔌 WebSockets Integration

The API exposes a Socket.io server on the same port for real-time events.
- **Authentication:** Pass the access token in `socket.handshake.auth.token`.
- **Events Emitted by Server:**
  - `NEW_MESSAGE`: Fired when a user receives a new chat message.
  - `BACKGROUND_TASK_COMPLETED`: Fired when an image finishes processing in the BullMQ worker.
  - `BACKGROUND_TASK_FAILED`: Fired if image processing fails.

---
*Built by Ricardo Vinagre*