import { SPEAKER_CONSTRAINTS, SpeakerDTO } from '@org/shared-types';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsNotEmpty, IsString, Length } from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CreateSpeakerDto implements Omit<SpeakerDTO, 'id'> {
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @Length(SPEAKER_CONSTRAINTS.name.min, SPEAKER_CONSTRAINTS.name.max)
  name!: string;

  @IsEmail()
  email!: string;

  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @Length(SPEAKER_CONSTRAINTS.talkTitle.min, SPEAKER_CONSTRAINTS.talkTitle.max)
  talkTitle!: string;

  @IsBoolean()
  isGDE!: boolean;
}
