# JanPulse - AI-Powered Political Intelligence Platform

## Project Summary

JanPulse is a comprehensive SaaS platform designed for political intelligence and campaign management. It provides real-time monitoring, analysis, and insights into public sentiment and political discourse across multiple channels.

## Features Implemented

### Backend (Node.js + Express)
- RESTful API architecture
- PostgreSQL database integration with Knex.js
- Redis for caching and real-time communication
- Socket.IO for live updates
- BullMQ for background job processing
- JWT-based authentication system
- Comprehensive data models for politicians, mentions, sentiment, etc.
- Database migrations and seeding

### Frontend (React + Vite)
- Modern, responsive UI with Tailwind CSS
- Real-time dashboard with live updates
- Multi-politician workspace management
- TV display mode for office monitoring
- Comprehensive data visualization with Recharts and D3.js
- Context-based state management
- Custom hooks for data fetching and utilities
- Notification system
- Error boundaries and loading states

### Core Functionality
1. **Mention Intelligence Feed** - Aggregate mentions from Twitter/X, Reddit, RSS news feeds, YouTube
2. **Sentiment Analysis Engine** - AI-powered sentiment classification
3. **Constituency Issue Radar** - NLP topic extraction and clustering
4. **Viral Talk Tracker** - Detection of viral content with alert system
5. **Social Media Analytics** - Performance tracking for politician's own social accounts
6. **Opposition & Party Monitor** - Comparison with rivals and party-level sentiment
7. **National Issue Pulse** - India-wide trending political topics
8. **Campaign Analytics Module** - Event tracking and performance metrics
9. **TV Display Mode** - Fullscreen dashboard optimized for office TVs
10. **Multi-Politician Workspace** - Manage multiple politician profiles

## Technical Architecture

### Backend Structure
```
/server
  /src
    /routes         # API endpoints
    /services       # Business logic
    /workers        # Background job processors
    /models         # Database models
    /middleware     # Express middleware
    /config         # Configuration files
    /db             # Database migrations and seeds
```

### Frontend Structure
```
/client
  /src
    /pages          # Page components
    /components     # Reusable UI components
    /hooks          # Custom React hooks
    /contexts       # React context providers
    /store          # State management
    /api            # API clients
    /utils          # Utility functions
    /styles         # CSS files
```

## Development Setup

1. **Prerequisites**: Docker and Docker Compose
2. **Installation**: 
   ```bash
   docker-compose up
   ```
3. **Access**: 
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## Key Technologies Used

- **Backend**: Node.js, Express, PostgreSQL, Redis, Socket.IO, BullMQ
- **Frontend**: React, Vite, Tailwind CSS, Recharts, D3.js
- **Authentication**: JWT with refresh tokens
- **Deployment**: Docker containers
- **Development**: Hot reloading, ESLint, Prettier

## Future Enhancements

1. Machine learning models for improved sentiment analysis
2. Advanced topic modeling and clustering
3. Predictive analytics for issue trends
4. Enhanced visualization options
5. Mobile application
6. Additional data sources
7. Internationalization support

## Conclusion

JanPulse provides a comprehensive solution for political intelligence gathering and analysis. With its real-time capabilities, multi-platform data aggregation, and intuitive dashboard, it enables political teams to stay informed about public sentiment and respond effectively to emerging issues.