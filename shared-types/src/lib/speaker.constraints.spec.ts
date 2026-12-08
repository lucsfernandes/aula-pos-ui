import { SPEAKER_CONSTRAINTS } from './speaker.constraints';

describe('SPEAKER_CONSTRAINTS', () => {
  it('should define name and talkTitle bounds', () => {
    expect(SPEAKER_CONSTRAINTS).toEqual({
      name: { min: 2, max: 100 },
      talkTitle: { min: 5, max: 150 },
    });
  });
});
