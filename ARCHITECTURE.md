# Architecture Documentation

## System Overview

Das Snake Game ist als Microservice-Architektur mit drei unabhängigen Services aufgebaut:

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│  Frontend   │─────▶│  Backend    │─────▶│  Database   │
│  (React)    │      │  (FastAPI)  │      │ (PostgreSQL)│
└─────────────┘      └─────────────┘      └─────────────┘
   Port: 80           Port: 8000           Port: 5432
```

## Frontend Architecture

### Technology Stack
- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **Language**: TypeScript 5.2
- **HTTP Client**: Axios 1.6
- **Styling**: Pure CSS with CSS Modules

### Component Structure

```
src/
├── components/          # React Components
│   ├── Game.tsx            # Main game canvas component
│   ├── HighscoreList.tsx   # Highscore display
│   └── GameOverModal.tsx   # Game over dialog
│
├── hooks/              # Custom React Hooks
│   ├── useGame.ts          # Game state management
│   └── useGameLoop.ts      # Game loop logic
│
├── services/           # API Communication
│   └── api.ts              # API service layer
│
├── types/              # TypeScript Definitions
│   ├── game.ts             # Game-related types
│   └── highscore.ts        # Highscore types
│
├── utils/              # Utility Functions
│   └── constants.ts        # Game constants
│
├── App.tsx             # Root component
└── main.tsx            # Application entry point
```

### Component Hierarchy

```
App
├── Game
│   └── Canvas (via useGameLoop)
├── HighscoreList
└── GameOverModal (conditional)
```

### State Management

- **Local State**: React useState für Component-State
- **Custom Hooks**: Kapselung der Spiellogik
- **No External State Manager**: Bewusst einfach gehalten

### Game Loop Architecture

1. **Initialization**: `useGame` Hook initialisiert Spielzustand
2. **Game Loop**: `useGameLoop` Hook läuft mit setInterval (150ms)
3. **Input Handling**: Keyboard Events werden global gefangen
4. **Rendering**: Canvas wird bei jedem State-Update neu gezeichnet
5. **Events**: Custom Events für foodEaten und gameOver

## Backend Architecture

### Technology Stack
- **Framework**: FastAPI 0.109
- **Runtime**: Python 3.11
- **ORM**: SQLAlchemy 2.0
- **Validation**: Pydantic 2.5
- **ASGI Server**: Uvicorn

### Layer Architecture

```
app/
├── api/                # API Endpoints
│   └── highscores.py       # Highscore routes
│
├── models/             # Database Models
│   └── highscore.py        # SQLAlchemy model
│
├── schemas/            # Pydantic Schemas
│   └── highscore.py        # Request/Response validation
│
├── services/           # Business Logic
│   └── highscore_service.py # Service layer
│
├── config/             # Configuration
│   └── database.py         # Database setup
│
└── main.py             # Application entry point
```

### Request Flow

```
Client Request
    ↓
FastAPI Router (api/highscores.py)
    ↓
Pydantic Validation (schemas/highscore.py)
    ↓
Service Layer (services/highscore_service.py)
    ↓
SQLAlchemy ORM (models/highscore.py)
    ↓
PostgreSQL Database
    ↓
Response (mit Pydantic Serialization)
    ↓
Client
```

### Dependency Injection

FastAPI's Depends() für:
- Database Session Management (`get_db`)
- Request Validation
- Automatic API Documentation

## Database Architecture

### Schema Design

```sql
highscores
├── id (SERIAL PRIMARY KEY)
├── player_name (VARCHAR(100))
├── score (INTEGER, CHECK >= 0)
└── created_at (TIMESTAMP WITH TIME ZONE)

Indexes:
- idx_highscores_score (score DESC)
- idx_highscores_created_at (created_at DESC)
- idx_highscores_player_name (player_name)
- idx_highscores_score_created (score DESC, created_at ASC)
```

### Views

1. **top_highscores**: Top 10 mit Ranking
2. **highscore_stats**: Statistiken über alle Scores

### Functions

- **cleanup_old_highscores()**: Behält nur Top 1000
- **trigger_cleanup_highscores()**: Automatische Cleanup nach Inserts

## Docker Architecture

### Container Structure

```yaml
Networks:
  snake_network (bridge)
    ├── db (PostgreSQL)
    ├── backend (FastAPI)
    └── frontend (Nginx)

Volumes:
  postgres_data (persistent)
```

### Build Strategy

1. **Database**: PostgreSQL 16 Alpine + Init Scripts
2. **Backend**: Python 3.11 Slim + Dependencies
3. **Frontend**: Multi-Stage Build
   - Stage 1: Node 20 Alpine (Build)
   - Stage 2: Nginx Alpine (Serve)

### Health Checks

- **Database**: `pg_isready` alle 10s
- **Backend**: curl auf `/health` alle 30s
- **Frontend**: Nginx default (implizit)

## Communication Flow

### Game Start Flow

```
1. User opens http://localhost
2. Frontend loaded from Nginx
3. Frontend fetches highscores: GET /api/highscores
4. Backend queries database
5. Backend returns JSON with camelCase
6. Frontend displays highscores
7. User starts game
```

### Game Over Flow

```
1. Game detects collision
2. Custom 'gameOver' event dispatched
3. GameOverModal appears
4. User enters name
5. Frontend: POST /api/highscores {playerName, score}
6. Backend validates with Pydantic
7. Service layer creates DB entry
8. Database stores with timestamp
9. Backend returns created highscore
10. Frontend reloads highscore list
11. Modal closes, game resets
```

## API Design

### RESTful Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | /api/highscores | List top scores |
| POST | /api/highscores | Create new score |
| GET | /health | Health check |

### Response Format

**Naming Convention**: camelCase (Frontend) ↔ snake_case (Backend)

Pydantic handles serialization with `alias` and `populate_by_name`.

Example:
```json
{
  "id": 1,
  "playerName": "Alice",
  "score": 150,
  "createdAt": "2025-12-13T10:00:00Z"
}
```

## Security Architecture

### Current Implementation
- CORS: Allow all origins (Development)
- Input Validation: Pydantic schemas
- SQL Injection: SQLAlchemy ORM prevents
- XSS: React escapes by default

### Production Recommendations
1. Restrict CORS to specific domains
2. Add rate limiting
3. Implement authentication (optional)
4. Use environment variables for secrets
5. Enable HTTPS
6. Add request logging
7. Implement CSP headers

## Scalability Considerations

### Current Bottlenecks
- Single database instance
- No caching layer
- Frontend served from single container

### Potential Improvements
1. **Database**:
   - Read replicas für Highscores
   - Connection pooling (bereits implementiert)
   
2. **Backend**:
   - Redis für Highscore-Caching
   - Multiple backend instances + Load Balancer
   
3. **Frontend**:
   - CDN für statische Assets
   - Service Worker für Offline-Support

## Monitoring & Observability

### Current Implementation
- Docker health checks
- FastAPI automatic API docs
- Console logging

### Recommendations
1. Structured logging (JSON)
2. Application metrics (Prometheus)
3. Error tracking (Sentry)
4. Request tracing (OpenTelemetry)
5. Database query monitoring

## Testing Strategy

### Backend Tests
- Unit Tests: Service Layer
- Integration Tests: API Endpoints
- Database Tests: Model Operations

### Frontend Tests (nicht implementiert)
- Unit Tests: Hooks & Utils
- Component Tests: React Testing Library
- E2E Tests: Playwright/Cypress

---

**Version**: 1.0.0  
**Last Updated**: Dezember 2025
