-- Snake Game Database Initialization Script

-- Create highscores table
CREATE TABLE IF NOT EXISTS highscores (
    id SERIAL PRIMARY KEY,
    player_name VARCHAR(100) NOT NULL,
    score INTEGER NOT NULL CHECK (score >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_highscores_score ON highscores(score DESC);
CREATE INDEX IF NOT EXISTS idx_highscores_created_at ON highscores(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_highscores_player_name ON highscores(player_name);
CREATE INDEX IF NOT EXISTS idx_highscores_score_created ON highscores(score DESC, created_at ASC);

-- Create view for top 10 highscores
CREATE OR REPLACE VIEW top_highscores AS
SELECT 
    id,
    player_name,
    score,
    created_at,
    RANK() OVER (ORDER BY score DESC, created_at ASC) as rank
FROM highscores
ORDER BY score DESC, created_at ASC
LIMIT 10;

-- Create view for highscore statistics
CREATE OR REPLACE VIEW highscore_stats AS
SELECT 
    COUNT(*) as total_games,
    COUNT(DISTINCT player_name) as unique_players,
    MAX(score) as highest_score,
    AVG(score)::INTEGER as average_score,
    MIN(score) as lowest_score,
    (SELECT player_name FROM highscores ORDER BY score DESC, created_at ASC LIMIT 1) as top_player
FROM highscores;

-- Function to clean old highscores (keep top 1000)
CREATE OR REPLACE FUNCTION cleanup_old_highscores()
RETURNS void AS $$
BEGIN
    DELETE FROM highscores
    WHERE id NOT IN (
        SELECT id FROM highscores
        ORDER BY score DESC, created_at ASC
        LIMIT 1000
    );
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically cleanup after inserts (optional)
CREATE OR REPLACE FUNCTION trigger_cleanup_highscores()
RETURNS TRIGGER AS $$
BEGIN
    -- Only cleanup every 100 inserts to avoid performance impact
    IF (SELECT COUNT(*) FROM highscores) % 100 = 0 THEN
        PERFORM cleanup_old_highscores();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER highscores_cleanup_trigger
    AFTER INSERT ON highscores
    FOR EACH ROW
    EXECUTE FUNCTION trigger_cleanup_highscores();

-- No sample data - players start with a clean highscore list

-- Grant permissions (already set via POSTGRES_USER)
-- This is just for documentation
COMMENT ON TABLE highscores IS 'Stores player highscores for the Snake game';
COMMENT ON COLUMN highscores.player_name IS 'Name of the player';
COMMENT ON COLUMN highscores.score IS 'Score achieved by the player';
COMMENT ON COLUMN highscores.created_at IS 'Timestamp when the score was recorded';
