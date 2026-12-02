

# LocalServe

### Full-Stack Home Service Booking & Management Platform

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?logo=bootstrap&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## Overview

LocalServe is a full-stack home service booking and
management platform designed to simplify the discovery,
booking and management of essential home services.

The platform combines responsive frontend interfaces,
secure backend APIs, persistent database storage,
third-party integrations, caching and asynchronous
background processing.

LocalServe follows a modular architecture with a clear
separation of frontend components, business logic,
database models, API routes and background workers.

## Key Features

### Service Management

- Browse available home services
- Search and filter services
- Dynamic pricing calculations
- Standard and urgent service options
- Responsive service catalog

### Booking Management

- Create service bookings
- View booking history
- Edit and delete eligible bookings
- Booking status management
- Real-time booking price calculation
- Booking confirmation
- Search and filter booking records

### Authentication and Authorization

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- HTTP-only authentication cookies
- Google OAuth 2.0 integration
- Customer and administrator roles
- Protected API endpoints
- Resource ownership validation

### Location Services

- OpenStreetMap Nominatim integration
- Location search
- Geographic coordinates
- Automatic address population
- External API error handling

### Notifications

- Asynchronous booking notifications
- Persistent notification storage
- Unread notification tracking
- Mark individual notifications as read
- Mark all notifications as read

### Advanced Backend

- Redis server-side caching
- BullMQ background job queues
- Independent worker processes
- Automatic job retries
- Duplicate notification prevention
- Request logging
- Unique request identifiers
- API rate limiting
- Centralized error handling
- Graceful shutdown
- Administrator queue monitoring

## Technology Stack

| Category | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| UI Framework | Bootstrap |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| ODM | Mongoose |
| Authentication | JWT, bcryptjs |
| OAuth | Google OpenID Connect |
| External API | OpenStreetMap Nominatim |
| Caching | Redis |
| Background Jobs | BullMQ |
| Redis Client | ioredis |
| Security | Helmet |
| Rate Limiting | Express Rate Limit |
| Logging | Morgan |
| Infrastructure | Docker |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A[Customer / Administrator] --> B[Frontend]
    B --> C[Express REST API]
    C --> D[Authentication Middleware]
    D --> E[Controllers and Services]

    E --> F[(MongoDB)]
    E --> G[(Redis Cache)]
    E --> H[BullMQ Queue]

    H --> I[Background Worker]
    I --> F

    E --> J[Google OAuth]
    E --> K[Nominatim API]
```

## Development Roadmap

The project is organized into progressive development
milestones, demonstrating the evolution of the application
from basic web functionality to advanced backend systems.

| Milestone | Implementation |
|---|---|
| 01 | HTML structure and server interaction |
| 02 | Form validation and request processing |
| 03 | Responsive UI and advanced CSS |
| 04 | Dynamic DOM manipulation and routing |
| 05 | REST API and CRUD operations |
| 06 | Database integration and authentication |
| 07 | External APIs and OAuth |
| 08 | Redis caching and background processing |

## Project Structure

The final application follows this modular structure:

```text
LocalServe/
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── services/
├── validators/
├── queues/
├── workers/
├── public/
│   ├── components/
│   ├── css/
│   ├── images/
│   ├── js/
│   ├── pages/
│   └── index.html
├── docs/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

## Installation

### Prerequisites

- Node.js 22
- npm
- Docker
- Git

### Install Dependencies

Navigate to the final application directory:

```bash
cd Task_8_Advanced_Server
npm install
```

### MongoDB

```bash
docker run -d \
  --name localserve-mongodb \
  --restart unless-stopped \
  -p 127.0.0.1:27017:27017 \
  -v localserve_mongo_data:/data/db \
  mongo:8
```

### Redis

```bash
docker run -d \
  --name localserve-redis \
  --restart unless-stopped \
  -p 127.0.0.1:6379:6379 \
  -v localserve_redis_data:/data \
  redis:7 \
  redis-server \
  --appendonly yes \
  --maxmemory-policy noeviction
```

If the containers already exist:

```bash
docker start localserve-mongodb localserve-redis
```

### Environment Configuration

```bash
cp .env.example .env
```

Configure the environment variables:

```env
PORT=3008
NODE_ENV=development

MONGO_URI=mongodb://127.0.0.1:27017/localserve_task8

REDIS_URL=redis://127.0.0.1:6379

CACHE_TTL=300

JWT_SECRET=YOUR_SECURE_RANDOM_SECRET

APP_ORIGIN=http://localhost:3008

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

GOOGLE_REDIRECT_URI=http://localhost:3008/api/oauth/google/callback

GEOCODING_URL=https://nominatim.openstreetmap.org/search

GEOCODING_USER_AGENT=LocalServe/1.0
```

Generate a secure JWT secret:

```bash
openssl rand -hex 32
```

Replace JWT_SECRET with the generated value.

Google OAuth credentials are optional for password-based
authentication but required for Google Sign-In.

Never commit environment secrets to the repository.

### Start Application

```bash
npm run dev
```

The command starts both the Express API server
and background notification worker.

Open:

http://localhost:3008

### Run Processes Independently

API server:

```bash
npm run dev:server
```

Background worker:

```bash
npm run dev:worker
```

## API Reference

### Authentication

| Method | Endpoint |
|---|---|
| POST | /api/auth/register |
| POST | /api/auth/login |
| POST | /api/auth/logout |
| GET | /api/auth/me |

### Services

| Method | Endpoint |
|---|---|
| GET | /api/services |

### Bookings

| Method | Endpoint |
|---|---|
| GET | /api/bookings |
| GET | /api/bookings/:id |
| POST | /api/bookings |
| PUT | /api/bookings/:id |
| DELETE | /api/bookings/:id |

### External Integrations

| Method | Endpoint |
|---|---|
| GET | /api/location/search?q=location |
| GET | /api/oauth/google |
| GET | /api/oauth/google/callback |

### Notifications

| Method | Endpoint |
|---|---|
| GET | /api/notifications |
| PATCH | /api/notifications/:id/read |
| PATCH | /api/notifications/read-all |

### System Monitoring

| Method | Endpoint |
|---|---|
| GET | /api/health |
| GET | /api/admin/jobs |

## Database Design

```mermaid
erDiagram
    USER ||--o{ BOOKING : creates
    USER ||--o{ NOTIFICATION : receives
    BOOKING ||--o{ NOTIFICATION : generates

    USER {
        ObjectId id
        String name
        String email
        String passwordHash
        String googleId
        String role
    }

    BOOKING {
        ObjectId id
        ObjectId user
        String service
        String address
        String date
        Number quantity
        Number total
        String status
    }

    NOTIFICATION {
        ObjectId id
        ObjectId user
        ObjectId booking
        String eventKey
        String title
        String message
        Boolean isRead
    }
```

## Caching Architecture

LocalServe implements a cache-aside strategy using Redis.

```mermaid
flowchart TD
    A[API Request] --> B{Redis Cache}
    B -->|HIT| C[Return Cached Response]
    B -->|MISS| D[Retrieve Original Data]
    D --> E[Store in Redis]
    E --> F[Return Response]
```

- Cache duration: 300 seconds.
- Public service information is cached.
- Cache hits and misses are identified by X-Cache headers.
- Private customer information is excluded from caching.

## Background Processing

```mermaid
flowchart LR
    A[Create Booking] --> B[MongoDB]
    B --> C[BullMQ Queue]
    C --> D[Redis]
    D --> E[Background Worker]
    E --> F[Notification]
```

Booking creation triggers an asynchronous notification job.

The background worker processes queued jobs independently,
supports retries and stores notifications in MongoDB.

## Security

- Password hashing
- HTTP-only authentication cookies
- JWT verification
- Role-based access control
- Resource ownership validation
- Request rate limiting
- HTTP security headers
- OAuth state validation
- PKCE authorization flow
- Request origin validation
- Environment-based secret management

## Testing

The application supports verification of:

- Authentication and authorization
- Booking CRUD operations
- Database persistence
- External API integration
- API rate limiting
- Redis connectivity
- Cache hits and misses
- Background job execution
- Notification persistence
- Administrator queue monitoring

### Health Check

```bash
curl http://localhost:3008/api/health
```

### Cache Verification

```bash
curl -i http://localhost:3008/api/services
```

## Future Enhancements

- Service provider onboarding
- Real-time booking tracking
- Online payment integration
- Service provider dashboards
- Ratings and reviews
- Email and SMS notifications
- AI-powered service recommendations
- Real-time notification delivery
- Automated testing
- CI/CD pipelines
- Cloud deployment
- Distributed rate limiting
- Transactional outbox architecture

## Current Limitations

LocalServe is a development-stage portfolio application.

Service prices are demonstration values.

Notifications are delivered in-app rather than through
external email or SMS providers.

Google Sign-In requires valid OAuth credentials.

External location search is subject to provider availability
and usage policies.

Production deployment requires HTTPS, authenticated databases,
Redis security, session revocation and additional testing.

## External API Attribution

Location data is provided by OpenStreetMap contributors.

https://www.openstreetmap.org/copyright

## Author

Developed by Omsai Varre.

Full Stack Development | AI-Assisted Development |
Backend Engineering | API Integration
