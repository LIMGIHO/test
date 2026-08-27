import { Inject, Injectable } from '@nestjs/common';
import { HttpClientService } from 'src/common/http/http-client.service';
import { ReservationProviderRequestDto } from './dto/reservation-provider.request.dto';
import { ReservationProviderResponseDto } from './dto/reservation-provider.response.dto';
import { ProviderError } from './error/provider-reservation.error';
import {
  HttpNetworkError,
  HttpResponseError,
  HttpTimeoutError,
} from 'src/common/http/http.error';

@Injectable()
export class ReservationProviderService {
  private readonly url: string;
  constructor(
    @Inject(HttpClientService) private readonly client: HttpClientService,
  ) {
    const url = process.env.PROVIDER_BASE_URL;
    if (!url) {
      throw Error();
    }

    this.url = url;
  }

  async reserve(
    request: ReservationProviderRequestDto,
  ): Promise<ReservationProviderResponseDto> {
    /**
     * TODO
     * 동시처리 제어 추가.
     */

    try {
      const response = await this.client.post<ReservationProviderResponseDto>(
        this.url,
        request,
      );

      if (!response?.data?.reservationId) {
        throw new ProviderError('INVALID_PROVIDER_RESPONSE');
      }
      const result: ReservationProviderResponseDto = {
        reservationId: response.data.reservationId,
      };

      return result;
    } catch (error) {
      if (error instanceof HttpTimeoutError) {
        throw new ProviderError('PROVIDER_TIMEOUT');
      }

      if (error instanceof HttpNetworkError) {
        throw new ProviderError('PROVIDER_NETWORK_ERROR');
      }

      if (error instanceof HttpResponseError) {
        if (error.status === 409) {
          throw new ProviderError('PROVIDER_REJECTED');
        }

        throw new ProviderError('PROVIDER_HTTP_ERROR');
      }

      throw error;
    }
  }
}
