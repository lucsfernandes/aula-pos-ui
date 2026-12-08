import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { SpeakerDTO } from '@org/shared-types';
import { Observable } from 'rxjs';

export type CreateSpeakerPayload = Omit<SpeakerDTO, 'id'>;

@Injectable({
  providedIn: 'root',
})
export class CfpService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = '/api/speakers';

  submit(payload: CreateSpeakerPayload): Observable<SpeakerDTO> {
    return this.http.post<SpeakerDTO>(this.endpoint, payload);
  }
}
