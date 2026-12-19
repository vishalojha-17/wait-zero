# wait-zero
online token booking system
# WAIT ZERO
Queue and token management web application for Hotels, Hospitals and Barber Shops.

## Requirements
- Node.js 18+
- MongoDB Community Server running locally, OR a MongoDB Atlas connection string
- VS Code (recommended)

## 1. Backend setup
Open a terminal in the `backend` folder:

```bash
npm install
```

Copy `.env.example` to `.env` and set your MongoDB connection string.
For local MongoDB, the default is:
`MONGO_URI=mongodb://127.0.0.1:27017/waitzero`

Start the backend:
```bash
npm run dev
```
Backend runs at http://localhost:5000

## 2. Frontend setup
Open a second terminal in the `frontend` folder:

```bash
npm install
npm run dev
```
Open the URL shown by Vite, usually http://localhost:5173

## Features
- Customer token booking for Hotel, Hospital and Barber Shop
- Token number generation
- Public token status lookup
- Admin queue dashboard
- Admin can mark a token Serving or Completed

## Demo note
This is an academic project starter. The admin dashboard is not password-protected.
Before real-world deployment, add authentication, authorization, rate limiting,
HTTPS, privacy controls and proper validation.
