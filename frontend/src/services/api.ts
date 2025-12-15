import axios from 'axios'
import type { Highscore, HighscoreCreate } from '../types/highscore'

// Empty baseURL means relative paths (same origin)
const axiosInstance = axios.create({
  baseURL: '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

export const apiService = {
  async getHighscores(): Promise<Highscore[]> {
    const response = await axiosInstance.get<Highscore[]>('/api/highscores')
    return response.data
  },

  async saveHighscore(playerName: string, score: number): Promise<Highscore> {
    const data: HighscoreCreate = { playerName, score }
    const response = await axiosInstance.post<Highscore>('/api/highscores', data)
    return response.data
  },

  async healthCheck(): Promise<{ status: string }> {
    const response = await axiosInstance.get('/health')
    return response.data
  },
}
