# LMS Backend

This folder contains the backend for the LMS application.

## Setup

1. Copy `.env.example` to `.env` and update values:

```
MONGO_URI=mongodb://127.0.0.1:27017/lms
PORT=5000
JWT_SECRET=your_jwt_secret_here
```

2. Install dependencies and run:

```bash
cd backend
npm install
npm run dev   # development with nodemon
# or
npm start     # production
```

3. API routes are mounted under `/api/users`.

Health check: `GET /api/health`
