import axios from 'axios';

describe('GET /api', () => {
  it('should return a message', async () => {
    const res = await axios.get(`/api`);

    expect(res.status).toBe(200);
    expect(res.data).toEqual({ message: 'Hello API' });
  });
});

describe('GET /api/speakers', () => {
  it('should return submitted speakers as SpeakerDTO objects', async () => {
    const payload = {
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      talkTitle: 'Signals na prática',
      isGDE: true,
    };

    const created = await axios.post('/api/speakers', payload);
    const response = await axios.get('/api/speakers');

    expect(response.status).toBe(200);
    expect(response.data).toEqual(
      expect.arrayContaining([
        {
          ...payload,
          id: created.data.id,
        },
      ]),
    );
  });
});
