# JanPulse - AI-Powered Political Intelligence Platform

## Project Overview

JanPulse is a B2B SaaS platform that provides real-time political intelligence for politicians and their campaign teams. It aggregates data from social media, news sources, and other platforms to give a comprehensive view of public sentiment and emerging issues.

## Key Features

1. **Mention Intelligence Feed** - Aggregate mentions from Twitter/X, Reddit, RSS news feeds, YouTube
2. **Sentiment Analysis Engine** - AI-powered sentiment classification using OpenAI GPT or Google Cloud NLP
3. **Constituency Issue Radar** - NLP topic extraction and clustering to identify key issues
4. **Viral Talk Tracker** - Detection of viral content with alert system
5. **Social Media Analytics** - Performance tracking for politician's own social accounts
6. **Opposition & Party Monitor** - Comparison with rivals and party-level sentiment
7. **National Issue Pulse** - India-wide trending political topics
8. **Campaign Analytics Module** - Event tracking and performance metrics
9. **TV Display Mode** - Fullscreen dashboard optimized for office TVs
10. **Multi-Politician Workspace** - Manage multiple politician profiles

## Technology Stack

### Backend
- Node.js + Express
- PostgreSQL (primary database)
- Redis (cache and pub/sub)
- Socket.io (real-time streaming)
- BullMQ (job queues for ingestion and processing)

### Frontend
- React + Vite
- Recharts + D3.js (data visualizations)
- Tailwind CSS (styling)
- Zustand (state management)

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
└── README.md               # Documentation
```

## Development Guidelines

### Backend Development

1. **Database Models**: Use Knex.js for database queries. All models are in `server/src/models/`
2. **API Routes**: RESTful endpoints in `server/src/routes/` with proper authentication middleware
3. **Services**: Business logic separated into service files in `server/src/services/`
4. **Workers**: Background processing with BullMQ in `server/src/workers/`
5. **Authentication**: JWT-based authentication with refresh tokens

### Frontend Development

1. **Component Structure**: 
   - Pages in `client/src/pages/`
   - Reusable components in `client/src/components/`
   - Shared components in `client/src/components/shared/`
   - Dashboard-specific components in `client/src/components/dashboard/`

2. **State Management**: Zustand stores in `client/src/store/`
3. **API Integration**: Axios clients in `client/src/api/` with React Query hooks
4. **Styling**: Tailwind CSS with custom configurations
5. **Real-time Updates**: Socket.io integration for live data

### Coding Standards

1. **Naming Conventions**:
   - Files: camelCase for JavaScript/JSX files
   - Components: PascalCase
   - Functions: camelCase
   - Constants: UPPER_SNAKE_CASE

2. **Code Organization**:
   - Single responsibility principle
   - Proper error handling
   - Consistent API response format
   - Environment-based configuration

3. **Security Practices**:
   - Input validation
   - Sanitization of user data
   - Proper authentication and authorization
   - Secure storage of secrets

## Environment Setup

### Required Environment Variables

Server (.env):
- DATABASE_URL
- REDIS_URL
- JWT_SECRET
- JWT_REFRESH_SECRET
- API keys for external services (Twitter, Reddit, YouTube, OpenAI)

Client (.env):
- VITE_API_URL
- VITE_SOCKET_URL

## Database Schema

Core entities:
- politicians: Politician profiles
- mentions: Raw ingested social media/news mentions
- sentiment_snapshots: Aggregated sentiment over time windows
- constituency_issues: Issue tracking per constituency
- social_posts: Own social media post analytics
- users: User accounts
- user_politicians: User-politician access mapping

## API Endpoints

Base URL: `/api/v1`

### Authentication
- POST /auth/register
- POST /auth/login
- POST /auth/refresh
- DELETE /auth/logout

### Politicians
- GET /politicians
- POST /politicians
- GET /politicians/:slug
- PUT /politicians/:slug
- DELETE /politicians/:slug

### Feed & Mentions
- GET /politicians/:slug/mentions
- GET /politicians/:slug/mentions/viral

### Sentiment
- GET /politicians/:slug/sentiment
- GET /politicians/:slug/sentiment/history
- GET /politicians/:slug/sentiment/breakdown

## Real-time Features

Socket.io events:
- mention:new - New mention arrives
- sentiment:update - Sentiment score updated
- alert:viral - New viral alert
- issue:spike - Issue trending spike
- topic:trending - New trending topic

Rooms:
- politician:{slug} - Dashboard updates
- tv:{slug} - TV mode updates

## Deployment Considerations

1. **Scalability**: 
   - Use BullMQ for background job processing
   - Implement proper caching with Redis
   - Horizontal scaling of API instances

2. **Monitoring**:
   - Application logging with Winston
   - Error tracking
   - Performance metrics

3. **Security**:
   - HTTPS in production
   - Rate limiting
   - Input validation and sanitization
   - Secure headers with Helmet

## Common Tasks

### Adding a New Feature

1. Create necessary database migrations
2. Implement model methods
3. Add API routes
4. Create frontend components
5. Integrate with state management
6. Add real-time updates if needed

### Data Ingestion

1. Add new source to ingestion worker
2. Implement parsing logic
3. Queue for sentiment analysis
4. Store in database
5. Emit real-time events

### Adding a New Politician Profile

1. Create politician record
2. Set up data ingestion jobs
3. Configure social media connections
4. Initialize analytics

## Troubleshooting

Common issues and solutions:
1. Database connection failures - Check DATABASE_URL and PostgreSQL service
2. Redis connection issues - Check REDIS_URL and Redis service
3. API authentication errors - Verify JWT configuration
4. Frontend build errors - Check Node.js version compatibility
5. Real-time updates not working - Verify Socket.io configuration

## Testing

1. Unit tests for models and services
2. Integration tests for API endpoints
3. End-to-end tests for critical user flows
4. Performance testing for data ingestion pipelines

## Future Enhancements

1. Machine learning models for improved sentiment analysis
2. Advanced topic modeling and clustering
3. Predictive analytics for issue trends
4. Enhanced visualization options
5. Mobile application
6. Additional data sources
7. Internationalization support