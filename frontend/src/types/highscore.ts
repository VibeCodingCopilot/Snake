export interface Highscore {
  id: number
  playerName: string
  score: number
  createdAt: string
}

export interface HighscoreCreate {
  playerName: string
  score: number
}
