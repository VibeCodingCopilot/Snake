# Database Service - PostgreSQL

## Übersicht

PostgreSQL 16 Datenbank für die Speicherung von Snake Game Highscores.

## Schema

### Tabelle: `highscores`

| Spalte | Typ | Beschreibung |
|--------|-----|--------------|
| id | SERIAL | Primärschlüssel |
| player_name | VARCHAR(100) | Spielername |
| score | INTEGER | Erreichter Score (>= 0) |
| created_at | TIMESTAMP | Zeitstempel der Erstellung |

### Indexes

- `idx_highscores_score`: Index auf Score (DESC) für schnelle Top-Score Abfragen
- `idx_highscores_created_at`: Index auf Erstellungszeit (DESC)
- `idx_highscores_player_name`: Index auf Spielername
- `idx_highscores_score_created`: Composite Index für optimale Sortierung

### Views

#### `top_highscores`
Zeigt die Top 10 Highscores mit Ranking.

```sql
SELECT * FROM top_highscores;
```

#### `highscore_stats`
Zeigt Statistiken über alle Highscores.

```sql
SELECT * FROM highscore_stats;
```

## Funktionen

### `cleanup_old_highscores()`
Entfernt alte Highscores, behält nur die Top 1000.

```sql
SELECT cleanup_old_highscores();
```

## Lokaler Zugriff

```bash
# Mit Docker Compose
docker-compose exec db psql -U snakeuser -d snakegame

# Direkt mit psql
psql -h localhost -U snakeuser -d snakegame
```

**Passwort:** `snakepass123`

## Nützliche Queries

### Top 10 Highscores
```sql
SELECT player_name, score, created_at
FROM highscores
ORDER BY score DESC, created_at ASC
LIMIT 10;
```

### Spieler-Statistiken
```sql
SELECT 
    player_name,
    COUNT(*) as games_played,
    MAX(score) as best_score,
    AVG(score)::INTEGER as avg_score
FROM highscores
GROUP BY player_name
ORDER BY best_score DESC;
```

### Letzte 24 Stunden
```sql
SELECT player_name, score, created_at
FROM highscores
WHERE created_at > NOW() - INTERVAL '24 hours'
ORDER BY created_at DESC;
```

## Backup & Restore

### Backup erstellen
```bash
docker-compose exec db pg_dump -U snakeuser snakegame > backup.sql
```

### Backup wiederherstellen
```bash
docker-compose exec -T db psql -U snakeuser snakegame < backup.sql
```

## Beispieldaten

Das Initialisierungsskript fügt 12 Beispiel-Highscores ein für Testzwecke.

## Performance

- Alle wichtigen Spalten sind indexiert
- Connection Pooling im Backend
- Automatische Cleanup-Funktion verhindert unbegrenztes Wachstum

## Sicherheit

**Für Produktion:**
- Passwörter ändern
- Zugriff auf localhost beschränken
- SSL/TLS Verbindungen verwenden
- Regelmäßige Backups einrichten
