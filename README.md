# 🏢 FlatFinder - Real Estate & Flat Rental Platform

> A production-ready, full-stack web application designed to seamlessly connect flat owners with potential tenants. Featuring real-time messaging, asynchronous background processing, and a highly responsive UI.

![Project Status](https://img.shields.io/badge/Status-Completed-success)
![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite-blue)
![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-green)
![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20Prisma-informational)

---

## 📖 Project Overview

**FlatFinder** is a comprehensive solution for the real estate rental market. It allows landlords to list properties with advanced details and image galleries, while enabling tenants to search, filter, and save their favorite flats. 

The platform bridges the communication gap by providing a **built-in, real-time messaging system**, eliminating the need for third-party communication tools during the initial negotiation phase.

### 📸 Screenshots
*(Note for the developer: Add 2-3 screenshots of your application here. Example: Dashboard, Flat Details, and Chat Window)*

`![Dashboard Preview](./docs/dashboard.png)`

---

## ✨ System Highlights

- **💬 Real-Time Communication:** Bidirectional chat system built with Socket.io, featuring instant notifications and unread message counters.
- **🖼️ Smart Image Processing:** Uploaded property images are offloaded to a Redis/BullMQ background worker where they are resized, converted to WebP, and processed for BlurHash placeholders before being uploaded to an S3 bucket or local storage.
- **🔒 Robust Security & Auth:** Short-lived JWT Access Tokens combined with HTTP-Only Refresh Tokens. Includes Role-Based Access Control (RBAC) for Admin and User privileges.
- **⚡ High-Performance UI:** Optimistic updates and intelligent caching mechanism powered by TanStack React Query.

---

## 🛠️ Technology Stack

This project is structured as a Monorepo containing both the client and server applications.

### **Frontend**
- **Framework:** React 18 + Vite
- **State Management & Data Fetching:** TanStack React Query
- **Routing:** React Router v6
- **Real-Time:** Socket.io-client
- **HTTP Client:** Axios (with custom interceptors for silent token refresh)

### **Backend**
- **Runtime:** Node.js + Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **Queue & Cache:** Redis + BullMQ
- **Media Processing:** Sharp (Image manipulation) + AWS S3 SDK
- **Validation:** Zod

---

## 📁 Repository Structure

The repository is divided into two main workspaces. For detailed documentation on how to set up, configure, and run each part of the system, please refer to their respective README files:

* 🖥️ [**Frontend Application**](./frontend/README.md) - UI, State, and API integration.
* ⚙️ [**Backend API**](./backend/README.md) - Core logic, Database access, and Background Jobs.

```text
root/
├── backend/            # Express REST API, Websockets & Workers
│   ├── src/
│   └── README.md       # Detailed backend setup & docs
├── frontend/           # React SPA
│   ├── src/
│   └── README.md       # Detailed frontend setup & docs
└── README.md           # You are here!
```

---

## 🚀 Quick Start Guide

To run this project locally, you will need **Node.js**, **PostgreSQL**, and **Redis** installed on your machine.

### 1. Database & Cache
Ensure your PostgreSQL and Redis servers are running. Create a new database for the project (e.g., `flatfinder_db`).

### 2. Backend Setup
Navigate to the backend folder, install dependencies, set up your environment variables, and run the server:

```bash
cd backend
npm install
npx prisma db push
npm run dev
```
*(For detailed environment variables, check the [Backend README](./backend/README.md))*

### 3. Frontend Setup
Open a new terminal, navigate to the frontend folder, install dependencies, and start the Vite development server:

```bash
cd frontend
npm install
npm run dev
```
*(For detailed environment variables, check the [Frontend README](./frontend/README.md))*

### 4. Open the App
Visit `http://localhost:5173` in your browser.

---
*Developed by Ricardo Vinagre - FullStack Developer*