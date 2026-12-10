# JobTrail

Track every job you apply to, from Wishlist to Offer. JobTrail replaces the job-search spreadsheet with a stage-based pipeline, interview notes, and response metrics.

- **Live:** https://job-trail-six.vercel.app
- **Repository:** https://github.com/RajdipGanguli/JobTrail

## Features

- **Pipeline Board:** Move applications across Wishlist, Applied, Assessment, Interview, Offer, and Rejected stages.
- **Interview Notes & Links:** Store recruiter details, round notes, salary figures, and original job posting URLs on every card.
- **Response Metrics:** Track total applications, active interviews, offers received, and overall response rate.
- **Quick Search & Shortcuts:** Filter roles and companies instantly using `⌘K` (`Ctrl+K` on Windows) or card quick-actions.
- **Private Accounts:** JWT-based authentication with hashed passwords so only you can view your pipeline.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, GSAP, Lenis, React Router
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose
- **Auth & Security:** JSON Web Tokens (JWT), bcryptjs, CORS

## Local Development

### 1. Backend Setup
```bash
cd jobtrail-backend
npm install
node server.js
Runs on `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd jobtrail-frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.
