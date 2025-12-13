import MockAdapter from 'axios-mock-adapter'
import { apiClient } from '@/utils/apiClient'
import { normalizeApiError } from '@/utils/apiError'

describe('api error handling', () => {
  const mock = new MockAdapter(apiClient)

  beforeEach(() => {
    mock.reset()
  })

  test('handles 500 errors', async () => {
    mock.onGet('/api/weather/KJFK').reply(500)

    try {
      await apiClient.get('/api/weather/KJFK')
    } catch (err) {
      expect(normalizeApiError(err, 'fallback').message).toMatch(/server error/i)
    }
  })

  test('handles 429 errors', async () => {
    mock.onGet('/api/weather/KJFK').reply(429)

    try {
      await apiClient.get('/api/weather/KJFK')
    } catch (err) {
      expect(normalizeApiError(err, 'fallback').message).toMatch(/rate limit/i)
    }
  })

  test('handles timeout errors', async () => {
    mock.onGet('/api/weather/KJFK').timeout()

    try {
      await apiClient.get('/api/weather/KJFK')
    } catch (err) {
      expect(normalizeApiError(err, 'fallback').message).toMatch(/timed out/i)
    }
  })
})
