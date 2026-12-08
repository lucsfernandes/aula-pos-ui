import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { SpeakerDTO } from '@org/shared-types';
import { CreateSpeakerDto } from './dto/create-speaker.dto';

@Injectable()
export class SpeakersService {
  private readonly speakers: SpeakerDTO[] = [];

  create(dto: CreateSpeakerDto): SpeakerDTO {
    const speaker: SpeakerDTO = {
      id: randomUUID(),
      name: dto.name,
      email: dto.email,
      talkTitle: dto.talkTitle,
      isGDE: dto.isGDE,
    };
    this.speakers.push(speaker);
    return { ...speaker };
  }

  findAll(): SpeakerDTO[] {
    return this.speakers.map((speaker) => ({ ...speaker }));
  }
}
