import axios from 'axios'

export function normalizeApiError(err: unknown, fallbackMessage: string) {
  if (axios.isAxiosError(err)) {
    if (err.code === 'ECONNABORTED' || err.message.toLowerCase().includes('timeout')) {
      return new Error('Request timed out. Please try again.')
    }

    const status = err.response?.status

    if (status === 429) {
      return new Error('Rate limit exceeded. Please try again later.')
    }

    if (status && status >= 500) {
      return new Error('Server error. Please try again later.')
    }

    if (status) {
      return new Error(`Request failed (${status}).`)
    }

    return new Error('Network error. Please check your connection.')
  }

  if (err instanceof Error) return err

  return new Error(fallbackMessage)
}
