# Implementation Details

## Frontend Implementation

### Game Canvas Rendering

Das Spiel wird auf einem HTML5 Canvas mit 20x20 Grid gerendert:

```typescript
const GRID_SIZE = 20
const CELL_SIZE = 25
// Canvas: 500x500 Pixel
```

**Rendering Logic:**
1. Canvas wird bei jedem Frame komplett neu gezeichnet
2. Grid-Linien werden als Hintergrund gezeichnet
3. Snake-Segmente mit Gradient-Fill
4. Snake-Kopf bekommt "Augen"
5. Food als roter Kreis

### Game Loop Implementation

**Interval-basiert:**
```typescript
setInterval(() => {
  moveSnake()
  checkCollisions()
  updateCanvas()
}, 150) // 150ms = ~6.7 FPS
```

**Alternative wäre requestAnimationFrame**, aber für Snake ist ein festes Interval besser geeignet.

### Collision Detection

**Wall Collision:**
```typescript
if (newHead.x < 0 || newHead.x >= GRID_SIZE ||
    newHead.y < 0 || newHead.y >= GRID_SIZE) {
  gameOver()
}
```

**Self Collision:**
```typescript
if (snake.some(segment => 
  segment.x === newHead.x && segment.y === newHead.y
)) {
  gameOver()
}
```

**Food Collision:**
```typescript
if (newHead.x === food.x && newHead.y === food.y) {
  score++
  growSnake()
  spawnNewFood()
}
```

### Direction Handling

**Opposite Direction Prevention:**
```typescript
const opposites = {
  UP: 'DOWN',
  DOWN: 'UP',
  LEFT: 'RIGHT',
  RIGHT: 'LEFT'
}

if (opposites[currentDirection] !== newDirection) {
  setDirection(newDirection)
}
```

Dies verhindert, dass die Schlange sich in sich selbst umdreht.

### Food Spawning Algorithm

```typescript
function generateFood(snake: Position[]) {
  let food: Position
  do {
    food = {
      x: random(0, GRID_SIZE),
      y: random(0, GRID_SIZE)
    }
  } while (snake.some(seg => 
    seg.x === food.x && seg.y === food.y
  ))
  return food
}
```

Food spawnt niemals auf der Schlange.

## Backend Implementation

### Database Connection

**SQLAlchemy Engine Setup:**
```python
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,  # Verify connections
    pool_size=5,         # Connection pool
    max_overflow=10      # Max additional connections
)
```

**Session Management:**
```python
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

FastAPI's Dependency Injection automatisiert Session-Handling.

### Pydantic Serialization

**CamelCase Aliasing:**
```python
class HighscoreResponse(BaseModel):
    player_name: str = Field(..., alias="playerName")
    created_at: datetime = Field(..., alias="createdAt")
    
    model_config = ConfigDict(
        populate_by_name=True  # Accept both names
    )
```

Dies ermöglicht:
- Backend arbeitet mit `snake_case`
- Frontend arbeitet mit `camelCase`
- Automatische Konvertierung

### Service Layer Pattern

**Vorteile:**
1. Business Logic getrennt von API Layer
2. Leichter testbar
3. Wiederverwendbar
4. Single Responsibility Principle

```python
class HighscoreService:
    @staticmethod
    def get_highscores(db: Session, limit: int = 10):
        return db.query(Highscore)\
                 .order_by(Highscore.score.desc())\
                 .limit(limit)\
                 .all()
```

### Health Check Implementation

```python
@app.get("/health")
async def health_check():
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        return {"status": "healthy"}
    except:
        return {"status": "unhealthy"}
    finally:
        db.close()
```

**Wichtig:** `text("SELECT 1")` statt String, um SQLAlchemy 2.0 kompatibel zu sein.

## Database Implementation

### Index Strategy

**Indexes für Performance:**

1. **score DESC**: Schnelle Top-Score Queries
2. **created_at DESC**: Zeitbasierte Sortierung
3. **player_name**: Player-Lookup
4. **Composite (score, created_at)**: Optimale Sortierung für Top 10

### Trigger Implementation

**Automatische Cleanup:**
```sql
CREATE TRIGGER highscores_cleanup_trigger
    AFTER INSERT ON highscores
    FOR EACH ROW
    EXECUTE FUNCTION trigger_cleanup_highscores();
```

Wird nur alle 100 Inserts ausgeführt, um Performance zu schonen.

### View Implementation

**Top Highscores mit Ranking:**
```sql
CREATE VIEW top_highscores AS
SELECT 
    *,
    RANK() OVER (ORDER BY score DESC, created_at ASC) as rank
FROM highscores
ORDER BY score DESC, created_at ASC
LIMIT 10;
```

`RANK()` Window Function gibt echtes Ranking (bei Gleichstand).

### Sample Data

12 Beispiel-Einträge mit zeitlich verteilten Timestamps:
- Unterschiedliche Scores (90-200)
- Verschiedene Spielernamen
- Realistische Zeitabstände

## Docker Implementation

### Multi-Stage Frontend Build

**Stage 1: Builder**
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG VITE_API_URL
RUN npm run build
```

**Stage 2: Production**
```dockerfile
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
```

**Vorteil:** Finales Image nur ~25MB statt ~200MB mit Node.

### Backend Health Check

```dockerfile
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1
```

Docker markiert Container als "unhealthy" wenn Health Check fehlschlägt.

### Database Initialization

```yaml
volumes:
  - ./database/init:/docker-entrypoint-initdb.d
```

PostgreSQL führt automatisch alle `.sql` Files beim ersten Start aus.

### Network Isolation

```yaml
networks:
  snake_network:
    driver: bridge
```

Alle Services im gleichen Netzwerk, extern nur exposte Ports erreichbar.

## CORS Configuration

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Production:** `allow_origins` auf spezifische Domains einschränken.

## Error Handling

### Frontend
```typescript
try {
  await apiService.saveHighscore(name, score)
} catch (error) {
  console.error('Failed:', error)
  alert('Fehler beim Speichern')
}
```

### Backend
```python
@router.post("/highscores")
async def create_highscore(highscore: HighscoreCreate):
    try:
        return HighscoreService.create_highscore(db, highscore)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
```

## Environment Variables

### Backend
```python
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://snakeuser:snakepass123@localhost:5432/snakegame"
)
```

### Frontend (Vite)
```typescript
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
```

**Build-time:** `VITE_API_URL` muss beim Build gesetzt werden (ARG in Dockerfile).

## CSS Architecture

**Styling-Ansatz:**
- Keine CSS-in-JS Libraries
- Separate CSS Files pro Component
- CSS Custom Properties für Theming
- Mobile-First Responsive Design

**Vorteile:**
- Keine Runtime-Overhead
- Einfach zu verstehen
- Browser-native Performance

## Performance Optimizations

### Frontend
1. React.StrictMode für Development
2. Canvas nur bei State-Änderung neu zeichnen
3. Event Listeners werden aufgeräumt (cleanup)
4. Vite's automatic code splitting

### Backend
1. Database Connection Pooling
2. SQLAlchemy Query Optimization
3. Pydantic Validation (native performance)
4. Uvicorn mit uvloop für async

### Database
1. Proper Indexing
2. Limited Query Results
3. Efficient View Definitions
4. Automatic Cleanup Trigger

---

**Implementation Status**: ✅ Vollständig implementiert und getestet  
**Technical Debt**: Minimal  
**Code Quality**: Production-ready
