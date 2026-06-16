# FreelanceHub — Freelancer Bidding Platform

A full-stack MERN platform where clients post projects, freelancers bid, work happens on-platform with milestone payments and real-time chat.

## Tech Stack
- **Frontend**: React, React Router, Socket.IO Client, Axios
- **Backend**: Node.js, Express, MongoDB (Mongoose), Socket.IO
- **Payments**: Razorpay (escrow milestone payments)
- **Auth**: JWT + bcryptjs

## Core Modules
| Module | Details |
|---|---|
| Auth | Register/Login for client, freelancer, admin roles |
| Projects | Post projects with skill-match freelancer notifications |
| Bidding | Freelancers submit price + timeline + proposal bids |
| Milestones | Escrow-based payments via Razorpay per milestone |
| Real-time Chat | Socket.IO chat rooms per project with file attachments |
| Portfolio & Ratings | Freelancer portfolio items + star ratings/reviews |
| Admin | Dispute resolution, platform fee management per user |

## Setup

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
# Fill in MONGO_URI, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
npm run dev
```

### 2. Frontend
```bash
cd client
npm install
npm start
```

### 3. Environment Variables (server/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/freelancer_platform
JWT_SECRET=your_jwt_secret_key
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
CLIENT_URL=http://localhost:3000
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET/POST | /api/projects | List/create projects |
| GET | /api/projects/:id | Project detail |
| POST | /api/bids | Submit bid |
| PATCH | /api/bids/:id/accept | Accept bid |
| POST | /api/milestones | Create milestone |
| POST | /api/milestones/:id/fund | Create Razorpay order |
| POST | /api/milestones/:id/verify | Verify payment |
| PATCH | /api/milestones/:id/approve | Release payment |
| GET | /api/chat/:room | Get chat history |
| POST | /api/chat/upload | Upload file attachment |
| POST/GET | /api/portfolio | Add/get portfolio items |
| POST | /api/portfolio/review | Submit review/rating |
| POST | /api/admin/dispute | Raise dispute |
| GET | /api/admin/disputes | List all disputes (admin) |
| PATCH | /api/admin/dispute/:id/resolve | Resolve dispute (admin) |
| PATCH | /api/admin/fee/:userId | Set platform fee (admin) |

## Project Structure
```
freelancer_website/
├── server/
│   ├── index.js          # Express + Socket.IO server
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   └── middleware/       # Auth + file upload middleware
└── client/
    ├── public/
    └── src/
        ├── pages/        # React pages
        ├── components/   # Navbar
        ├── context/      # AuthContext
        └── utils/        # Axios instance
```
