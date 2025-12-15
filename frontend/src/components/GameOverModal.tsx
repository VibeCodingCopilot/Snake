import { useState } from 'react'
import './GameOverModal.css'

interface GameOverModalProps {
  score: number
  onSave: (playerName: string) => void
  onPlayAgain: () => void
}

function GameOverModal({ score, onSave, onPlayAgain }: GameOverModalProps) {
  const [playerName, setPlayerName] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!playerName.trim()) {
      alert('Bitte gib deinen Namen ein!')
      return
    }

    setIsSaving(true)
    await onSave(playerName.trim())
    setIsSaving(false)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2 className="modal-title">Game Over!</h2>
        <p className="modal-score">
          Dein Score: <span className="score-highlight">{score}</span>
        </p>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="playerName">Dein Name:</label>
            <input
              id="playerName"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Name eingeben..."
              maxLength={50}
              autoFocus
              disabled={isSaving}
              className="name-input"
            />
          </div>

          <div className="modal-actions">
            <button
              type="submit"
              disabled={isSaving || !playerName.trim()}
              className="save-button"
            >
              {isSaving ? 'Speichere...' : 'Score speichern'}
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              disabled={isSaving}
              className="play-again-button"
            >
              Neues Spiel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default GameOverModal
