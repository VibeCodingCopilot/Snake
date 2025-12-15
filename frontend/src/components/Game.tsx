import { useEffect, useRef } from 'react'
import { useGameLoop } from '../hooks/useGameLoop'
import { GRID_SIZE, CELL_SIZE } from '../utils/constants'
import type { GameState } from '../types/game'
import './Game.css'

interface GameProps {
  gameState: GameState
  onStart: () => void
}

function Game({ gameState, onStart }: GameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { snake, food } = useGameLoop(gameState)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.fillStyle = '#1a1a2e'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Draw grid
    ctx.strokeStyle = '#16213e'
    ctx.lineWidth = 1
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath()
      ctx.moveTo(i * CELL_SIZE, 0)
      ctx.lineTo(i * CELL_SIZE, GRID_SIZE * CELL_SIZE)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, i * CELL_SIZE)
      ctx.lineTo(GRID_SIZE * CELL_SIZE, i * CELL_SIZE)
      ctx.stroke()
    }

    // Draw snake
    snake.forEach((segment, index) => {
      const gradient = ctx.createLinearGradient(
        segment.x * CELL_SIZE,
        segment.y * CELL_SIZE,
        (segment.x + 1) * CELL_SIZE,
        (segment.y + 1) * CELL_SIZE
      )
      
      if (index === 0) {
        // Head
        gradient.addColorStop(0, '#00ff88')
        gradient.addColorStop(1, '#00cc6a')
      } else {
        // Body
        gradient.addColorStop(0, '#4ecca3')
        gradient.addColorStop(1, '#3ead85')
      }

      ctx.fillStyle = gradient
      ctx.fillRect(
        segment.x * CELL_SIZE + 1,
        segment.y * CELL_SIZE + 1,
        CELL_SIZE - 2,
        CELL_SIZE - 2
      )

      // Eyes on head
      if (index === 0) {
        ctx.fillStyle = '#1a1a2e'
        ctx.beginPath()
        ctx.arc(
          segment.x * CELL_SIZE + CELL_SIZE * 0.3,
          segment.y * CELL_SIZE + CELL_SIZE * 0.3,
          2,
          0,
          Math.PI * 2
        )
        ctx.fill()
        ctx.beginPath()
        ctx.arc(
          segment.x * CELL_SIZE + CELL_SIZE * 0.7,
          segment.y * CELL_SIZE + CELL_SIZE * 0.3,
          2,
          0,
          Math.PI * 2
        )
        ctx.fill()
      }
    })

    // Draw food
    if (food) {
      const foodGradient = ctx.createRadialGradient(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        0,
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2
      )
      foodGradient.addColorStop(0, '#ff6b6b')
      foodGradient.addColorStop(1, '#ee5a52')

      ctx.fillStyle = foodGradient
      ctx.beginPath()
      ctx.arc(
        food.x * CELL_SIZE + CELL_SIZE / 2,
        food.y * CELL_SIZE + CELL_SIZE / 2,
        CELL_SIZE / 2 - 2,
        0,
        Math.PI * 2
      )
      ctx.fill()
    }
  }, [snake, food])

  return (
    <div className="game">
      <canvas
        ref={canvasRef}
        width={GRID_SIZE * CELL_SIZE}
        height={GRID_SIZE * CELL_SIZE}
        className="game-canvas"
      />
      
      {gameState === 'idle' && (
        <div className="game-overlay">
          <div className="game-start">
            <h2>Bereit zum Spielen?</h2>
            <p>Nutze die Pfeiltasten oder WASD zum Steuern</p>
            <button onClick={onStart} className="start-button">
              Spiel starten
            </button>
          </div>
        </div>
      )}

      {gameState === 'gameOver' && (
        <div className="game-overlay">
          <div className="game-over">
            <h2>Game Over!</h2>
          </div>
        </div>
      )}
    </div>
  )
}

export default Game
