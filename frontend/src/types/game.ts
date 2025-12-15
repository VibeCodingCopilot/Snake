export type GameState = 'idle' | 'playing' | 'gameOver'

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT'

export interface Position {
  x: number
  y: number
}
