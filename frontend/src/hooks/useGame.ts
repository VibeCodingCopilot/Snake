import { useState, useEffect, useCallback } from 'react'
import type { GameState } from '../types/game'

export function useGame() {
  const [gameState, setGameState] = useState<GameState>('idle')
  const [score, setScore] = useState(0)

  useEffect(() => {
    const handleFoodEaten = () => {
      setScore(prev => prev + 10)
    }

    const handleGameOver = () => {
      setGameState('gameOver')
    }

    window.addEventListener('foodEaten', handleFoodEaten)
    window.addEventListener('gameOver', handleGameOver)

    return () => {
      window.removeEventListener('foodEaten', handleFoodEaten)
      window.removeEventListener('gameOver', handleGameOver)
    }
  }, [])

  const startGame = useCallback(() => {
    setScore(0)
    setGameState('playing')
  }, [])

  const resetGame = useCallback(() => {
    setScore(0)
    setGameState('idle')
  }, [])

  return {
    gameState,
    score,
    startGame,
    resetGame,
  }
}
