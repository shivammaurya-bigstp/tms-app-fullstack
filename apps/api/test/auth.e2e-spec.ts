import 'reflect-metadata';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

/**
 * Smoke test the full auth flow: signup → login → /me.
 * Requires DATABASE_URL to point at a running Postgres (see docker-compose.yml).
 * Wipes the User and Firm tables before running.
 */
describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  const email = `e2e-${Date.now()}@tms.test`;
  const password = 'password123';
  const firmName = 'E2E Transport';

  beforeAll(async () => {
    process.env.JWT_SECRET ??= 'test-secret';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
    await prisma.user.deleteMany({ where: { email } });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.firm.deleteMany({ where: { name: firmName } });
    await app.close();
  });

  let token: string;

  it('POST /auth/signup creates a firm and owner', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ firmName, email, password })
      .expect(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.role).toBe('TRANSPORT_OWNER');
    expect(res.body.firm.name).toBe(firmName);
    token = res.body.token;
  });

  it('POST /auth/login returns a valid token', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    expect(res.body.token).toEqual(expect.any(String));
    token = res.body.token;
  });

  it('GET /me requires a token', async () => {
    await request(app.getHttpServer()).get('/me').expect(401);
  });

  it('GET /me returns the authenticated user and firm', async () => {
    const res = await request(app.getHttpServer())
      .get('/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(res.body.user.email).toBe(email);
    expect(res.body.user.role).toBe('TRANSPORT_OWNER');
    expect(res.body.firm.name).toBe(firmName);
  });
});
