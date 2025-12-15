import { useState, useEffect } from 'react'
import Game from './components/Game'
import HighscoreList from './components/HighscoreList'
import GameOverModal from './components/GameOverModal'
import { useGame } from './hooks/useGame'
import { apiService } from './services/api'
import type { Highscore } from './types/highscore'
import './App.css'

function App() {
  const { gameState, score, startGame, resetGame } = useGame()
  const [highscores, setHighscores] = useState<Highscore[]>([])
  const [showGameOver, setShowGameOver] = useState(false)

  useEffect(() => {
    loadHighscores()
  }, [])

  useEffect(() => {
    if (gameState === 'gameOver') {
      setShowGameOver(true)
    }
  }, [gameState])

  const loadHighscores = async () => {
    try {
      const data = await apiService.getHighscores()
      console.log('Highscores loaded:', data)
      setHighscores(data || [])
    } catch (error) {
      console.error('Failed to load highscores:', error)
      setHighscores([])
    }
  }

  const handleSaveScore = async (playerName: string) => {
    try {
      await apiService.saveHighscore(playerName, score)
      await loadHighscores()
      setShowGameOver(false)
      resetGame()
    } catch (error) {
      console.error('Failed to save highscore:', error)
      alert('Fehler beim Speichern des Highscores')
    }
  }

  const handlePlayAgain = () => {
    setShowGameOver(false)
    resetGame()
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>🐍 Snake Game</h1>
        <div className="score-display">
          Score: <span className="score-value">{score}</span>
        </div>
      </header>

      <main className="app-main">
        <div className="game-container">
          <Game
            gameState={gameState}
            onStart={startGame}
          />
        </div>

        <aside className="highscore-container">
          <HighscoreList highscores={highscores} />
        </aside>
      </main>

      {showGameOver && (
        <GameOverModal
          score={score}
          onSave={handleSaveScore}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  )
}

export default App
