import { Inject, Injectable } from '@nestjs/common';
import { HttpClientService } from 'src/common/http/http-client.service';
import { ReservationProviderRequestDto } from './dto/reservation-provider.request.dto';
import { ReservationProviderResponseDto } from './dto/reservation-provider.response.dto';
import {
  LastErrorCode,
  ProviderError,
  toProviderError,
} from './error/provider-reservation.error';

@Injectable()
export class ReservationProviderService {
  private readonly url: string;
  constructor(
    @Inject(HttpClientService) private readonly client: HttpClientService,
  ) {
    const PROVIDER_URL =
      process.env.PROVIDER_BASE_URL ?? 'http://localhost:4000';
    const url = PROVIDER_URL;
    if (!url) {
      throw Error();
    }

    this.url = url;
  }

  async reserve(
    request: ReservationProviderRequestDto,
  ): Promise<ReservationProviderResponseDto> {
    try {
      const response = await this.client.post<ReservationProviderResponseDto>(
        `${this.url}/reservations`,
        request,
      );

      const reservationId = response?.data?.reservationId;
      if (typeof reservationId !== 'string' || reservationId.trim() === '') {
        throw new ProviderError(
          LastErrorCode.INVALID_PROVIDER_RESPONSE,
          response.status,
        );
      }
      const result: ReservationProviderResponseDto = {
        reservationId: response.data.reservationId,
      };

      return result;
    } catch (error) {
      throw toProviderError(error);
    }
  }
}
