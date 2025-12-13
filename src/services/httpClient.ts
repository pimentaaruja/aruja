import axios, { AxiosInstance, AxiosError } from 'axios';
import { config } from '@/config/index.js';
import logger from '@/logger/index.js';

class HttpClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      timeout: config.api.timeout,
      headers: {
        'User-Agent': config.api.userAgent,
      },
    });

    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        logger.error(
          {
            url: error.config?.url,
            method: error.config?.method,
            status: error.response?.status,
            message: error.message,
          },
          'HTTP request failed'
        );
        throw error;
      }
    );
  }

  async get<T>(url: string, options = {}): Promise<T> {
    try {
      const response = await this.client.get<T>(url, options);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async post<T>(url: string, data?: unknown, options = {}): Promise<T> {
    try {
      const response = await this.client.post<T>(url, data, options);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: unknown): Error {
    if (axios.isAxiosError(error)) {
      const message = (error.response?.data as Record<string, unknown> | undefined)?.message ||
        error.message;
      const status = error.response?.status || 500;

      const apiError = new Error(String(message));
      Object.defineProperty(apiError, 'statusCode', {
        value: status,
        enumerable: true,
      });
      Object.defineProperty(apiError, 'originalError', {
        value: error,
        enumerable: true,
      });
      return apiError;
    }

    if (error instanceof Error) {
      return error;
    }

    return new Error('Unknown error occurred');
  }
}

export const httpClient = new HttpClient();
