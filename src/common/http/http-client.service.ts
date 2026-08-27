import { Injectable } from '@nestjs/common';
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import {
  HttpNetworkError,
  HttpResponseError,
  HttpTimeoutError,
} from './http.error';

export interface HttpResponse<T> {
  status: number;
  data: T;
}

@Injectable()
export class HttpClientService {
  private readonly client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      timeout: 1000,
    });
  }

  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<HttpResponse<T>> {
    try {
      const response = await this.client.post<T>(url, data, config);
      return {
        status: response.status,
        data: response.data,
      };
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        throw error;
      }

      if (error.code === 'ECONNABORTED') {
        throw new HttpTimeoutError();
      }

      if (!error.response) {
        throw new HttpNetworkError();
      }

      throw new HttpResponseError(error.response.status);
    }
  }
}
