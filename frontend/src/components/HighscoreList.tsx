import type { Highscore } from '../types/highscore'
import './HighscoreList.css'

interface HighscoreListProps {
  highscores: Highscore[]
}

function HighscoreList({ highscores }: HighscoreListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  // Defensive check
  if (!highscores || !Array.isArray(highscores)) {
    return (
      <div className="highscore-list">
        <h2 className="highscore-title">🏆 Top 10 Highscores</h2>
        <div className="no-scores">
          <p>Highscores werden geladen...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="highscore-list">
      <h2 className="highscore-title">🏆 Top 10 Highscores</h2>
      
      {highscores.length === 0 ? (
        <div className="no-scores">
          <p>Noch keine Highscores vorhanden.</p>
          <p>Sei der Erste!</p>
        </div>
      ) : (
        <ol className="scores">
          {highscores.map((highscore, index) => (
            <li
              key={highscore.id}
              className={`score-item ${index < 3 ? 'top-three' : ''}`}
            >
              <div className="rank">#{index + 1}</div>
              <div className="player-info">
                <div className="player-name">{highscore.playerName}</div>
                <div className="score-date">{formatDate(highscore.createdAt)}</div>
              </div>
              <div className="score-value">{highscore.score}</div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export default HighscoreList
