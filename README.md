# Snake Web Game - Microservice Architecture

Ein klassisches Snake-Spiel als Web-Anwendung mit Microservice-Architektur, entwickelt mit React, FastAPI und PostgreSQL.

## Projektarchitektur

Das Projekt ist in drei unabhängige Services aufgeteilt:

### 🎮 Frontend Service
- **Technologie**: React 18 + Vite + TypeScript
- **Port**: 80 (Docker), 5173 (lokal)
- **Beschreibung**: Benutzeroberfläche mit Spiellogik und Highscore-Anzeige

### 🔧 Backend Service
- **Technologie**: Python FastAPI
- **Port**: 8000
- **Beschreibung**: REST-API für Highscore-Verwaltung

### 💾 Database Service
- **Technologie**: PostgreSQL 16
- **Port**: 5432
- **Beschreibung**: Persistente Speicherung von Highscores

## Erste Schritte

### Voraussetzungen
- Docker Desktop
- Docker Compose

### Entwicklungsumgebung starten

1. **Alle Services mit Docker Compose starten:**
   ```bash
   docker-compose up --build
   ```

2. **Zugriff auf die Services:**
   - Frontend: http://localhost
   - Backend API: http://localhost:8000
   - API Dokumentation: http://localhost:8000/docs
   - Datenbank: localhost:5432

### Lokale Entwicklung ohne Docker

#### Frontend
```bash
cd frontend
npm install
npm run dev
```

**Läuft auf:** http://localhost:5173

#### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

**Läuft auf:** http://localhost:8000

## API-Endpunkte

| Methode | Endpunkt | Beschreibung |
|---------|----------|--------------|
| GET | `/api/highscores` | Highscores abrufen (Top 10) |
| POST | `/api/highscores` | Neuen Highscore speichern |
| GET | `/health` | Backend Health Check |

### Highscore Abfragen

**Einfachste Methode:** Öffne http://localhost im Browser - die Highscore-Liste wird automatisch rechts neben dem Spiel angezeigt.

## Technologie-Stack

| Layer | Technologie | Version |
|-------|------------|---------|
| Frontend | React | 18.2 |
| Build Tool | Vite | 5.0 |
| Language | TypeScript | 5.2 |
| Backend | FastAPI | 0.109 |
| Runtime | Python | 3.11 |
| Database | PostgreSQL | 16 |
| ORM | SQLAlchemy | 2.0 |
| Container | Docker | Latest |
| Orchestration | Docker Compose | 3.8 |

## Lizenz

Dieses Projekt dient als Lernprojekt und Demonstrationszwecken.

---

**Erstellt**: Dezember 2025
**Status**: Produktionsbereit
