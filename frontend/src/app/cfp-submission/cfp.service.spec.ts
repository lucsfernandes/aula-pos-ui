import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SpeakerDTO } from '@org/shared-types';
import { CfpService, CreateSpeakerPayload } from './cfp.service';

describe('CfpService', () => {
  let service: CfpService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(CfpService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should send a POST request to /api/speakers with the speaker payload', () => {
    const payload: CreateSpeakerPayload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Signals na prática',
      isGDE: true,
    };

    const mockResponse: SpeakerDTO = {
      id: 'speaker-123',
      ...payload,
    };

    let actualResponse: SpeakerDTO | undefined;
    service.submit(payload).subscribe((response) => {
      actualResponse = response;
    });

    const req = httpTesting.expectOne('/api/speakers');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);

    req.flush(mockResponse);
    expect(actualResponse).toEqual(mockResponse);
  });
});
