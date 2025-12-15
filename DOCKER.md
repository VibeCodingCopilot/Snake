# Docker Configuration Guide

## Overview

Das Snake Game nutzt Docker Compose mit 3 Services:

```
┌──────────────────────────────────────────┐
│         docker-compose.yml               │
├──────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐       │
│  │ Database    │  │ Backend     │       │
│  │ PostgreSQL  │◄─┤ FastAPI     │       │
│  │ :5432       │  │ :8000       │       │
│  └─────────────┘  └──────▲──────┘       │
│                           │              │
│                    ┌──────┴──────┐       │
│                    │ Frontend    │       │
│                    │ React+Nginx │       │
│                    │ :80         │       │
│                    └─────────────┘       │
└──────────────────────────────────────────┘
```

## Docker Compose Structure

### Services

#### 1. Database (db)
```yaml
services:
  db:
    build: ./database
    container_name: snake_database
    ports: ["5432:5432"]
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/init:/docker-entrypoint-initdb.d
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U snakeuser -d snakegame"]
```

**Features:**
- PostgreSQL 16 Alpine
- Persistent volume für Daten
- Automatische Schema-Initialisierung
- Health Check alle 10s

#### 2. Backend (backend)
```yaml
services:
  backend:
    build: ./backend
    container_name: snake_backend
    ports: ["8000:8000"]
    depends_on:
      db:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
```

**Features:**
- Python 3.11 Slim
- curl für Health Checks
- Wartet auf DB Health
- Auto-restart bei Failure

#### 3. Frontend (frontend)
```yaml
services:
  frontend:
    build:
      context: ./frontend
      args:
        VITE_API_URL: http://localhost:8000
    container_name: snake_frontend
    ports: ["80:80"]
    depends_on: [backend]
```

**Features:**
- Multi-Stage Build
- Nginx für Production
- Build-time API URL
- Kleines Image (~25MB)

### Networks

```yaml
networks:
  snake_network:
    driver: bridge
```

**Purpose:**
- Isolierte Kommunikation zwischen Services
- Services können sich per Name erreichen (db, backend, frontend)
- Nur exposte Ports nach außen sichtbar

### Volumes

```yaml
volumes:
  postgres_data:
    driver: local
```

**Purpose:**
- Persistente Datenspeicherung
- Daten bleiben bei Container-Neustarts erhalten
- Daten bleiben bei `docker-compose down` erhalten
- Nur mit `docker-compose down -v` gelöscht

## Dockerfiles

### Database Dockerfile

```dockerfile
FROM postgres:16-alpine
COPY init/*.sql /docker-entrypoint-initdb.d/
EXPOSE 5432
```

**Funktionsweise:**
1. PostgreSQL 16 Alpine als Basis (~240MB)
2. SQL-Scripts werden beim ersten Start ausgeführt
3. Scripts in `/docker-entrypoint-initdb.d/` werden alphabetisch ausgeführt

### Backend Dockerfile

```dockerfile
FROM python:3.11-slim

# curl für Health Checks
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

**Optimierungen:**
- `--no-cache-dir`: Spart Speicherplatz
- `rm -rf /var/lib/apt/lists/*`: Cleanup nach apt-get
- Slim Image statt Full Python (~150MB vs ~900MB)

### Frontend Dockerfile

```dockerfile
# Stage 1: Build
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
RUN npm run build

# Stage 2: Production
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

**Multi-Stage Build:**
- **Stage 1**: Node zum Bauen (~500MB während Build)
- **Stage 2**: Nur Nginx + Static Files (~25MB final)
- **Ergebnis**: 95% Speicherersparnis

## Build Process

### Development Build

```bash
docker-compose up --build
```

**Was passiert:**
1. Alle Dockerfiles werden neu gebaut
2. Images werden erstellt
3. Container werden gestartet
4. Logs werden angezeigt (Foreground)

### Production Build

```bash
docker-compose up -d --build
```

**Unterschied:**
- `-d`: Detached mode (Background)
- Keine Log-Ausgabe im Terminal

### Selective Build

```bash
# Nur ein Service neu bauen
docker-compose up --build backend

# Mehrere Services
docker-compose up --build backend db
```

## Health Checks

### Database Health Check

```yaml
healthcheck:
  test: ["CMD-SHELL", "pg_isready -U snakeuser -d snakegame"]
  interval: 10s
  timeout: 5s
  retries: 5
```

**Status-Prüfung:**
```bash
docker inspect snake_database | grep -A 5 Health
```

### Backend Health Check

```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
  interval: 30s
  timeout: 10s
  retries: 3
  start_period: 40s
```

**start_period:** Backend braucht Zeit zum Starten (DB-Verbindung, etc.)

### Frontend Health Check

Nginx hat einen impliziten Health Check (HTTP 200 auf Root).

## Volume Management

### Inspect Volume

```bash
docker volume inspect snake_postgres_data
```

### Backup Volume

```bash
docker run --rm \
  -v snake_postgres_data:/data \
  -v $(pwd):/backup \
  alpine tar czf /backup/postgres_backup.tar.gz /data
```

### Restore Volume

```bash
docker run --rm \
  -v snake_postgres_data:/data \
  -v $(pwd):/backup \
  alpine tar xzf /backup/postgres_backup.tar.gz -C /
```

### Delete Volume

```bash
docker-compose down -v  # Löscht ALLE Daten!
```

## Networking

### Internal Communication

Services erreichen sich per Hostname:

```python
# Backend → Database
DATABASE_URL = "postgresql://snakeuser:snakepass123@db:5432/snakegame"
                                                    # ^^ Service-Name
```

### External Access

- **Frontend**: http://localhost:80
- **Backend**: http://localhost:8000
- **Database**: localhost:5432

### Port Mapping

```yaml
ports:
  - "8000:8000"  # host:container
  - "80:80"
  - "5432:5432"
```

## Environment Variables

### Docker Compose

```yaml
environment:
  DATABASE_URL: postgresql://snakeuser:snakepass123@db:5432/snakegame
  POSTGRES_USER: snakeuser
  POSTGRES_PASSWORD: snakepass123
```

### Build Arguments

```yaml
build:
  context: ./frontend
  args:
    VITE_API_URL: http://localhost:8000
```

**Wichtig:** Build Args sind zur Build-Zeit, nicht zur Laufzeit!

## Common Commands

### Start Services

```bash
docker-compose up              # Foreground
docker-compose up -d           # Background
docker-compose up --build      # Rebuild + Start
```

### Stop Services

```bash
docker-compose stop            # Stop (Container bleiben)
docker-compose down            # Stop + Remove Container
docker-compose down -v         # + Remove Volumes
```

### View Logs

```bash
docker-compose logs            # Alle Logs
docker-compose logs -f         # Follow mode
docker-compose logs backend    # Nur ein Service
docker-compose logs --tail=100 # Letzte 100 Zeilen
```

### Restart Service

```bash
docker-compose restart backend
docker-compose restart         # Alle Services
```

### Execute Commands

```bash
# In Container Shell
docker-compose exec backend bash
docker-compose exec db psql -U snakeuser -d snakegame

# Einzelner Befehl
docker-compose exec backend python --version
```

## Troubleshooting

### Problem: Container startet nicht

```bash
# Logs prüfen
docker-compose logs backend

# Health Status
docker inspect snake_backend | grep -A 10 Health

# Container direkt starten (Debug)
docker run -it --rm snake-backend bash
```

### Problem: Port bereits belegt

```bash
# Port-Nutzung prüfen (Windows)
netstat -ano | findstr :8000

# Prozess beenden
taskkill /PID <PID> /F
```

### Problem: Database Connection Failed

```bash
# DB Health prüfen
docker-compose exec db pg_isready -U snakeuser

# DB Logs
docker-compose logs db

# Verbindung testen
docker-compose exec backend python -c "from app.config.database import engine; engine.connect()"
```

### Problem: Build schlägt fehl

```bash
# Cache leeren
docker-compose build --no-cache

# System aufräumen
docker system prune -a
docker volume prune
```

## Production Considerations

### Security

1. **Secrets Management:**
   ```bash
   # Nutze Docker Secrets statt Environment Variables
   echo "snakepass123" | docker secret create db_password -
   ```

2. **Network Isolation:**
   ```yaml
   # Nur Backend kann auf DB zugreifen
   services:
     db:
       networks:
         - backend_network  # Nicht direkt exposed
   ```

3. **Read-Only Filesystem:**
   ```yaml
   services:
     frontend:
       read_only: true
       tmpfs:
         - /tmp
   ```

### Resource Limits

```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M
        reservations:
          cpus: '0.25'
          memory: 256M
```

### Restart Policy

```yaml
services:
  backend:
    restart: unless-stopped  # or always, on-failure
```

## Performance Optimization

### Build Caching

```dockerfile
# Dependencies zuerst kopieren (besseres Caching)
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .  # Source Code danach
```

### Image Size

- Alpine Linux statt Full OS
- Multi-Stage Builds
- `.dockerignore` File nutzen

### Network Performance

```yaml
networks:
  snake_network:
    driver: bridge
    driver_opts:
      com.docker.network.driver.mtu: 1500
```

---

**Container Images Größe:**
- Frontend: ~25 MB (Nginx + Static)
- Backend: ~450 MB (Python + Dependencies)
- Database: ~240 MB (PostgreSQL Alpine)

**Total**: ~715 MB für alle 3 Services
