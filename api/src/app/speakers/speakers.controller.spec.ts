import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../app.module';

const VALID_PAYLOAD = {
  name: 'Ada Lovelace',
  email: 'ada@example.com',
  talkTitle: 'Signals na prática',
  isGDE: true,
};

describe('SpeakersController (HTTP)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /api/speakers accepts a valid payload and returns 201 with generated id', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/speakers')
      .send(VALID_PAYLOAD)
      .expect(201);

    expect(response.body).toEqual({
      ...VALID_PAYLOAD,
      id: expect.any(String),
    });
    expect(response.body.id.length).toBeGreaterThan(0);
  });

  it('POST /api/speakers returns distinct ids for consecutive submissions', async () => {
    const first = await request(app.getHttpServer())
      .post('/api/speakers')
      .send(VALID_PAYLOAD)
      .expect(201);

    const second = await request(app.getHttpServer())
      .post('/api/speakers')
      .send({ ...VALID_PAYLOAD, isGDE: false })
      .expect(201);

    expect(first.body.id).not.toBe(second.body.id);
  });

  it.each<[string, Record<string, unknown>]>([
    ['empty body', {}],
    [
      'missing isGDE',
      {
        name: VALID_PAYLOAD.name,
        email: VALID_PAYLOAD.email,
        talkTitle: VALID_PAYLOAD.talkTitle,
      },
    ],
    ['blank name (spaces only)', { ...VALID_PAYLOAD, name: '   ' }],
    ['blank talkTitle (spaces only)', { ...VALID_PAYLOAD, talkTitle: '     ' }],
    ['malformed email', { ...VALID_PAYLOAD, email: 'ada-at-example' }],
    ['isGDE as string', { ...VALID_PAYLOAD, isGDE: 'true' }],
    ['name too short', { ...VALID_PAYLOAD, name: 'A' }],
    ['talkTitle too short', { ...VALID_PAYLOAD, talkTitle: 'Oi' }],
    ['name longer than 100 chars', { ...VALID_PAYLOAD, name: 'a'.repeat(101) }],
    ['talkTitle longer than 150 chars', { ...VALID_PAYLOAD, talkTitle: 'a'.repeat(151) }],
    ['non-string name', { ...VALID_PAYLOAD, name: 123 }],
    ['non-string talkTitle', { ...VALID_PAYLOAD, talkTitle: 123 }],
    ['non-string email', { ...VALID_PAYLOAD, email: 123 }],
    ['client-supplied id', { ...VALID_PAYLOAD, id: 'abc' }],
    ['unknown property', { ...VALID_PAYLOAD, role: 'admin' }],
  ])('POST /api/speakers rejects %s with 400 Bad Request', async (_label, payload) => {
    await request(app.getHttpServer())
      .post('/api/speakers')
      .send(payload)
      .expect(400);
  });

  it('POST /api/speakers returns statusCode 400 and field-level messages without stack traces', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/speakers')
      .send({
        name: '',
        email: 'x',
        talkTitle: 'Título válido',
        isGDE: false,
      })
      .expect(400);

    expect(response.body.statusCode).toBe(400);
    expect(Array.isArray(response.body.message)).toBe(true);
    const messages = (response.body.message as string[]).join(' ');
    expect(messages).toContain('name');
    expect(messages).toContain('email');
    expect(response.body.stack).toBeUndefined();
  });
});
