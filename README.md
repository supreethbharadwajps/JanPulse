# JanPulse - AI-Powered Political Intelligence Platform

**The Pulse of Your Constituency. Always On.**

JanPulse is a B2B SaaS platform that provides real-time political intelligence for politicians and their campaign teams. It aggregates data from social media, news sources, and other platforms to give a comprehensive view of public sentiment and emerging issues.

**Note**: This implementation uses a local AI model for sentiment analysis and NLP tasks, providing full control over data privacy and eliminating dependency on external API services.

## Features

- **Mention Intelligence Feed**: Aggregate mentions from Twitter/X, Reddit, RSS news feeds, YouTube, and more
- **Sentiment Analysis Engine**: AI-powered sentiment classification using a local AI model for full data privacy and offline capability
- **Constituency Issue Radar**: NLP topic extraction and clustering to identify key issues
- **Viral Talk Tracker**: Detection of viral content with alert system
- **Social Media Analytics**: Performance tracking for politician's own social accounts
- **Opposition & Party Monitor**: Comparison with rivals and party-level sentiment
- **National Issue Pulse**: India-wide trending political topics
- **Campaign Analytics Module**: Event tracking and performance metrics
- **TV Display Mode**: Fullscreen dashboard optimized for office TVs
- **Multi-Politician Workspace**: Manage multiple politician profiles

## Tech Stack

### Backend
- Node.js + Express
- PostgreSQL (primary database)
- Redis (cache and pub/sub)
- Socket.io (real-time streaming)
- BullMQ (job queues for ingestion and processing)
- Local AI Model (for sentiment analysis and NLP tasks)

### Frontend
- React + Vite
- Recharts + D3.js (data visualizations)
- Tailwind CSS (styling)
- Zustand (state management)

## Prerequisites

- Docker and Docker Compose
- Node.js 18+ (if running locally without Docker)

## Getting Started

### Using Docker (Recommended)

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd janpulse
   ```

2. Start the development environment:
   ```bash
   docker-compose up
   ```

3. Access the application:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
   - Database: localhost:5432
   - Redis: localhost:6379

### Local Development Setup

1. Install dependencies for both server and client:
   ```bash
   # Install server dependencies
   cd server
   npm install
   
   # Install client dependencies
   cd ../client
   npm install
   ```

2. Set up environment variables:
   - Copy `server/.env.example` to `server/.env` and fill in the values
   - Copy `client/.env.example` to `client/.env` and fill in the values

3. Start the development servers:
   ```bash
   # Start server (from server directory)
   npm run dev
   
   # Start client (from client directory)
   npm run dev
   ```

## Project Structure

```
janpulse/
├── server/                 # Backend API
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── workers/        # Background job processors
│   │   ├── models/         # Database models
│   │   ├── middleware/     # Express middleware
│   │   ├── config/         # Configuration files
│   │   ├── db/             # Database migrations and seeds
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # Server entry point
│   └── .env                # Environment variables
│
├── client/                 # Frontend application
│   ├── src/
│   │   ├── pages/          # Page components
│   │   ├── components/     # Reusable components
│   │   ├── hooks/          # Custom hooks
│   │   ├── store/          # State management
│   │   ├── api/            # API clients
│   │   ├── styles/         # CSS files
│   │   ├── App.jsx         # Root component
│   │   └── main.jsx        # Entry point
│   └── .env                # Environment variables
│
├── docker-compose.yml      # Docker Compose configuration
└── README.md               # This file
```

## Environment Variables

### Server (.env)
```env
# Server
PORT=3001
NODE_ENV=development

# PostgreSQL
DATABASE_URL=postgresql://janpulse:janpulse_dev@localhost:5432/janpulse

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here

# API Keys (optional for external data sources)
TWITTER_BEARER_TOKEN=
REDDIT_CLIENT_ID=
REDDIT_CLIENT_SECRET=
YOUTUBE_API_KEY=

# Local AI Model Configuration
AI_MODEL_PATH=./models/sentiment_model.bin
AI_MODEL_TYPE=local-transformer
```

### Client (.env)
```env
VITE_API_URL=http://localhost:3001
VITE_SOCKET_URL=http://localhost:3001
```

## Development

### Database Migrations

To run migrations:
```bash
cd server
npx knex migrate:latest
```

To create a new migration:
```bash
npx knex migrate:make migration_name
```

### Seeding Demo Data

To seed the database with demo data:
```bash
npx knex seed:run
```

## API Documentation

The API is RESTful and follows standard conventions. Base URL: `/api/v1`

### Authentication
- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login user
- `POST /auth/refresh` - Refresh token
- `DELETE /auth/logout` - Logout user

### Politicians
- `GET /politicians` - List all politicians for current user
- `POST /politicians` - Create new politician profile
- `GET /politicians/:slug` - Get politician details
- `PUT /politicians/:slug` - Update politician profile
- `DELETE /politicians/:slug` - Delete politician profile

### Feed & Mentions
- `GET /politicians/:slug/mentions` - Paginated mention feed
- `GET /politicians/:slug/mentions/viral` - Top viral mentions

### Sentiment
- `GET /politicians/:slug/sentiment` - Current overall sentiment score
- `GET /politicians/:slug/sentiment/history` - Time series data
- `GET /politicians/:slug/sentiment/breakdown` - By platform breakdown

### More endpoints...
(See full API documentation in the codebase)

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a pull request

## License

This project is proprietary and confidential. All rights reserved.

## Support

For support, contact the development team.