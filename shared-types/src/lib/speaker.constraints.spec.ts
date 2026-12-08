import { SPEAKER_CONSTRAINTS } from './speaker.constraints';

describe('SPEAKER_CONSTRAINTS', () => {
  it('should define length limits for name and talkTitle', () => {
    expect(SPEAKER_CONSTRAINTS).toEqual({
      name: { min: 2, max: 100 },
      talkTitle: { min: 5, max: 150 },
    });
  });
});
