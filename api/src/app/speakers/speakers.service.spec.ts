import { Test } from '@nestjs/testing';
import { SpeakersService } from './speakers.service';

describe('SpeakersService', () => {
  let service: SpeakersService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      providers: [SpeakersService],
    }).compile();

    service = moduleRef.get(SpeakersService);
  });

  it('returns the submitted fields with a non-empty generated id', () => {
    const payload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Signals na prática',
      isGDE: true,
    };

    const created = service.create(payload);

    expect(created).toEqual({
      ...payload,
      id: expect.any(String),
    });
    expect(created.id.length).toBeGreaterThan(0);
  });

  it('generates distinct ids for consecutive submissions', () => {
    const first = service.create({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Signals na prática',
      isGDE: true,
    });
    const second = service.create({
      name: 'Grace Hopper',
      email: 'grace@example.com',
      talkTitle: 'Compiladores modernos',
      isGDE: false,
    });

    expect(first.id).not.toBe(second.id);
  });
});
