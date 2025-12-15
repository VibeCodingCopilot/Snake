import { useState, useEffect, useCallback, useRef } from 'react'
import type { GameState, Position, Direction } from '../types/game'
import { GRID_SIZE, INITIAL_SNAKE_LENGTH, GAME_SPEED } from '../utils/constants'

export function useGameLoop(gameState: GameState) {
  const [snake, setSnake] = useState<Position[]>([])
  const [food, setFood] = useState<Position | null>(null)
  const [direction, setDirection] = useState<Direction>('RIGHT')
  const [nextDirection, setNextDirection] = useState<Direction>('RIGHT')
  const gameLoopRef = useRef<number>()

  // Initialize game
  useEffect(() => {
    if (gameState === 'playing') {
      initializeGame()
    } else if (gameState === 'idle') {
      setSnake([])
      setFood(null)
      setDirection('RIGHT')
      setNextDirection('RIGHT')
    }
  }, [gameState])

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return

      const keyMap: Record<string, Direction> = {
        'ArrowUp': 'UP',
        'ArrowDown': 'DOWN',
        'ArrowLeft': 'LEFT',
        'ArrowRight': 'RIGHT',
        'w': 'UP',
        'W': 'UP',
        's': 'DOWN',
        'S': 'DOWN',
        'a': 'LEFT',
        'A': 'LEFT',
        'd': 'RIGHT',
        'D': 'RIGHT',
      }

      const newDirection = keyMap[e.key]
      if (!newDirection) return

      e.preventDefault()

      // Prevent opposite direction
      const opposites: Record<Direction, Direction> = {
        'UP': 'DOWN',
        'DOWN': 'UP',
        'LEFT': 'RIGHT',
        'RIGHT': 'LEFT',
      }

      if (opposites[direction] !== newDirection) {
        setNextDirection(newDirection)
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [gameState, direction])

  const initializeGame = useCallback(() => {
    const initialSnake: Position[] = []
    const startX = Math.floor(GRID_SIZE / 2)
    const startY = Math.floor(GRID_SIZE / 2)

    for (let i = 0; i < INITIAL_SNAKE_LENGTH; i++) {
      initialSnake.push({ x: startX - i, y: startY })
    }

    setSnake(initialSnake)
    setDirection('RIGHT')
    setNextDirection('RIGHT')
    generateFood(initialSnake)
  }, [])

  const generateFood = useCallback((currentSnake: Position[]) => {
    let newFood: Position

    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      }
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y))

    setFood(newFood)
  }, [])

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
      return
    }

    gameLoopRef.current = window.setInterval(() => {
      setDirection(nextDirection)
      
      setSnake(currentSnake => {
        if (currentSnake.length === 0) return currentSnake

        const head = currentSnake[0]
        const newHead = { ...head }

        // Move head
        switch (nextDirection) {
          case 'UP':
            newHead.y -= 1
            break
          case 'DOWN':
            newHead.y += 1
            break
          case 'LEFT':
            newHead.x -= 1
            break
          case 'RIGHT':
            newHead.x += 1
            break
        }

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          window.dispatchEvent(new CustomEvent('gameOver'))
          return currentSnake
        }

        // Check self collision
        if (currentSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          window.dispatchEvent(new CustomEvent('gameOver'))
          return currentSnake
        }

        const newSnake = [newHead, ...currentSnake]

        // Check food collision
        if (food && newHead.x === food.x && newHead.y === food.y) {
          window.dispatchEvent(new CustomEvent('foodEaten'))
          generateFood(newSnake)
        } else {
          newSnake.pop()
        }

        return newSnake
      })
    }, GAME_SPEED)

    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current)
      }
    }
  }, [gameState, nextDirection, food, generateFood])

  return { snake, food, direction }
}
