# Snake Game - Development Guide

## Projektstruktur

```
Snake/
├── frontend/           # React TypeScript Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── Dockerfile
│
├── backend/            # FastAPI Python Backend
│   ├── app/
│   │   ├── api/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── config/
│   │   └── main.py
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
│
├── database/           # PostgreSQL Database
│   ├── init/
│   │   └── init.sql
│   ├── Dockerfile
│   └── README.md
│
├── docker-compose.yml
├── README.md
└── .gitignore
```

## Entwicklungsumgebung einrichten

### Frontend Entwicklung

1. **Abhängigkeiten installieren:**
   ```bash
   cd frontend
   npm install
   ```

2. **Entwicklungsserver starten:**
   ```bash
   npm run dev
   ```
   Frontend läuft auf: http://localhost:5173

3. **Build erstellen:**
   ```bash
   npm run build
   ```

4. **TypeScript prüfen:**
   ```bash
   npm run type-check
   ```

### Backend Entwicklung

1. **Virtuelle Umgebung erstellen:**
   ```bash
   cd backend
   python -m venv venv
   ```

2. **Virtuelle Umgebung aktivieren:**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

3. **Abhängigkeiten installieren:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Entwicklungsserver starten:**
   ```bash
   uvicorn app.main:app --reload
   ```
   Backend läuft auf: http://localhost:8000

5. **Tests ausführen:**
   ```bash
   pytest tests/ -v
   ```

6. **Test Coverage:**
   ```bash
   pytest tests/ --cov=app --cov-report=html
   ```

### Datenbank

1. **PostgreSQL lokal starten:**
   ```bash
   docker-compose up db -d
   ```

2. **Mit Datenbank verbinden:**
   ```bash
   psql -h localhost -U snakeuser -d snakegame
   ```
   Passwort: `snakepass123`

3. **Schema prüfen:**
   ```sql
   \dt  -- Tabellen anzeigen
   \d highscores  -- Tabellenstruktur
   ```

## Docker Workflow

### Einzelne Services starten

```bash
# Nur Datenbank
docker-compose up db -d

# Backend mit Datenbank
docker-compose up db backend -d

# Alle Services
docker-compose up -d
```

### Services neu bauen

```bash
# Alle Services neu bauen
docker-compose up --build

# Einzelnen Service neu bauen
docker-compose up --build backend
```

### Logs anzeigen

```bash
# Alle Logs
docker-compose logs -f

# Nur Backend
docker-compose logs -f backend

# Letzte 100 Zeilen
docker-compose logs --tail=100 backend
```

### Services stoppen

```bash
# Services stoppen
docker-compose stop

# Services stoppen und entfernen
docker-compose down

# Mit Volumes löschen
docker-compose down -v
```

## API Testen

### Mit cURL

```bash
# Health Check
curl http://localhost:8000/health

# Highscores abrufen
curl http://localhost:8000/api/highscores

# Highscore speichern
curl -X POST http://localhost:8000/api/highscores \
  -H "Content-Type: application/json" \
  -d '{"playerName":"TestPlayer","score":150}'
```

### Mit Browser

- API Dokumentation: http://localhost:8000/docs
- Alternative Docs: http://localhost:8000/redoc

## Debugging

### Frontend Debugging

1. **Browser DevTools:**
   - F12 in Chrome/Firefox
   - Console Tab für JavaScript Fehler
   - Network Tab für API Calls

2. **React DevTools Extension:**
   - Chrome/Firefox Extension installieren
   - Components und State inspizieren

### Backend Debugging

1. **Logs prüfen:**
   ```bash
   docker-compose logs -f backend
   ```

2. **In Container einsteigen:**
   ```bash
   docker exec -it snake_backend bash
   ```

3. **Python Debugger:**
   - `breakpoint()` im Code hinzufügen
   - Container mit `docker attach snake_backend` anhängen

### Datenbank Debugging

1. **SQL-Abfragen direkt ausführen:**
   ```bash
   docker exec -it snake_database psql -U snakeuser -d snakegame
   ```

2. **Tabellen-Inhalt prüfen:**
   ```sql
   SELECT * FROM highscores ORDER BY score DESC LIMIT 10;
   SELECT * FROM highscore_stats;
   ```

## Häufige Probleme

### Problem: Frontend kann Backend nicht erreichen

**Lösung:**
```bash
# VITE_API_URL prüfen
cat frontend/.env

# Sollte sein:
VITE_API_URL=http://localhost:8000
```

### Problem: Database connection failed

**Lösung:**
```bash
# Prüfen ob Datenbank läuft
docker ps | grep snake_database

# Health Check
docker inspect snake_database | grep healthy

# Neu starten
docker-compose restart db
```

### Problem: Port bereits belegt

**Lösung:**
```bash
# Prozess auf Port finden (Windows PowerShell)
netstat -ano | findstr :8000

# Prozess beenden
taskkill /PID <PID> /F
```

### Problem: Docker Build schlägt fehl

**Lösung:**
```bash
# Cache leeren
docker-compose build --no-cache

# Alte Images entfernen
docker system prune -a
```

## Code-Qualität

### Frontend Linting

```bash
cd frontend
npm run lint
```

### Backend Code Style

```bash
cd backend

# Black Formatter
black app/ tests/

# Flake8 Linter
flake8 app/ tests/

# MyPy Type Checker
mypy app/
```

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000
```

### Backend (.env)
```
DATABASE_URL=postgresql://snakeuser:snakepass123@localhost:5432/snakegame
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=snakeuser
POSTGRES_PASSWORD=snakepass123
POSTGRES_DB=snakegame
```

## Git Workflow

### Branch Strategie

```bash
# Feature Branch erstellen
git checkout -b feature/neue-funktion

# Änderungen committen
git add .
git commit -m "feat: neue Funktion hinzugefügt"

# Zurück zu main und mergen
git checkout main
git merge feature/neue-funktion
```

### Commit Message Format

```
feat: Neue Funktion
fix: Bugfix
docs: Dokumentation
style: Formatierung
refactor: Code-Umstrukturierung
test: Tests hinzufügen
chore: Build-Tasks, Dependencies
```

## Performance Optimization

### Frontend

1. **Code Splitting:** Vite macht das automatisch
2. **Image Optimization:** WebP statt PNG verwenden
3. **Bundle Size:** `npm run build` und `dist/` Größe prüfen

### Backend

1. **Database Indexes:** Bereits auf `score` und `created_at`
2. **Connection Pooling:** SQLAlchemy nutzt Pool automatisch
3. **Caching:** Bei Bedarf Redis hinzufügen

## Security

### Frontend
- Keine Secrets im Code
- HTTPS in Produktion
- Content Security Policy

### Backend
- Input Validation mit Pydantic
- SQL Injection Prevention mit SQLAlchemy
- CORS korrekt konfiguriert

### Database
- Starke Passwörter verwenden
- Zugriff auf localhost beschränken
- Backups regelmäßig erstellen

## Deployment Vorbereitung

### Production Build

```bash
# Frontend Production Build
cd frontend
npm run build

# Docker Production Build
docker-compose -f docker-compose.prod.yml up --build
```

### Environment für Production

1. Passwörter ändern
2. Debug Mode deaktivieren
3. HTTPS konfigurieren
4. Monitoring einrichten

---

**Weitere Dokumentation:**
- [ARCHITECTURE.md](ARCHITECTURE.md) - Architektur-Details
- [IMPLEMENTATION.md](IMPLEMENTATION.md) - Implementierungs-Details
- [DOCKER.md](DOCKER.md) - Docker-Konfiguration
