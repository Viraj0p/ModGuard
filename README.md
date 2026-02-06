# ModGuard - AI Content Moderation SaaS

A full-featured AI-powered content moderation platform that detects hate speech, NSFW content, violence, spam, and more.

## Features

- **Text Moderation** - Analyze comments, posts, and chat messages
- **Image Moderation** - Detect NSFW, violence, and harmful imagery
- **Video Moderation** - Frame-by-frame content analysis
- **Audio Moderation** - Transcript-based content checking

### Content Categories Detected
- 🚫 Hate Speech
- 🤬 Abusive Language
- 🔞 NSFW/Sexual Content
- ⚠️ Violence
- 📧 Spam & Scams
- 🤥 Misinformation
- 💀 Toxic Comments

## Tech Stack

- **Backend**: Node.js, Express, TypeScript, Prisma
- **Frontend**: Next.js 14, React, CSS
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **AI**: Google Gemini API

## Quick Start

### 1. Add your Gemini API Key

Edit `backend/.env` and add your API key:
```
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Start the Backend

```bash
cd backend
npm run dev
```

Backend runs on http://localhost:3001

### 3. Start the Frontend

```bash
cd frontend
npm run dev
```

Dashboard runs on http://localhost:3000

## API Usage

### Text Moderation
```bash
curl -X POST http://localhost:3001/api/v1/moderate/text \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{"text": "Content to moderate"}'
```

### Image Moderation
```bash
curl -X POST http://localhost:3001/api/v1/moderate/image \
  -H "X-API-Key: your_api_key" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/image.jpg"}'
```

## Dashboard

1. Sign up at http://localhost:3000/signup
2. Get your API key on the Keys page
3. Use the Playground to test moderation
4. View logs and analytics on the Dashboard

## Project Structure

```
Saas/
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/    # API endpoints
│   │   ├── services/  # Moderation logic
│   │   └── middleware/# Auth & rate limiting
│   └── prisma/        # Database schema
│
└── frontend/          # Next.js dashboard
    └── src/app/
        ├── dashboard/ # Main app pages
        ├── login/     # Auth pages
        └── signup/
```

## License

MIT
