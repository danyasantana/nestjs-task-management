import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

describe('Task Manager (e2e)', () => {
  let app: INestApplication<App>;
  let dbFile: string;

  beforeEach(async () => {
    dbFile = path.join(os.tmpdir(), `task-manager-test-${Date.now()}-${Math.random()}.sqlite`);
    process.env.DB_TYPE = 'sqljs';
    process.env.DB_FILE = dbFile;
    process.env.JWT_SECRET = 'test-secret';
    process.env.THROTTLE_TTL = '60000';
    process.env.THROTTLE_LIMIT = '1000';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
  });

  const creds = (u: string) => ({ username: u, password: 'Teste1234' });

  async function signupAndSignin(username: string): Promise<string> {
    await request(app.getHttpServer()).post('/auth/signup').send(creds(username)).expect(201);
    const res = await request(app.getHttpServer()).post('/auth/signin').send(creds(username)).expect(201);
    return res.text;
  }

  it('auth signup/signin/me', async () => {
    const token = await signupAndSignin('alice1');
    const me = await request(app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(me.body.username).toBe('alice1');
    expect(me.body.password).toBeUndefined();
  });

  it('tasks are isolated per user', async () => {
    const tokenA = await signupAndSignin('usera1');
    const tokenB = await signupAndSignin('userb1');

    const created = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ title: 'Task A', description: 'desc' })
      .expect(201);

    const listB = await request(app.getHttpServer())
      .get('/tasks')
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(200);
    expect(listB.body).toHaveLength(0);

    await request(app.getHttpServer())
      .get(`/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${tokenB}`)
      .expect(404);

    await request(app.getHttpServer())
      .patch(`/tasks/${created.body.id}/status`)
      .set('Authorization', `Bearer ${tokenB}`)
      .send({ status: 'DONE' })
      .expect(404);
  });

  it('validates uuid and body', async () => {
    const token = await signupAndSignin('valid1');
    await request(app.getHttpServer())
      .get('/tasks/abc')
      .set('Authorization', `Bearer ${token}`)
      .expect(400);

    await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '', description: 'x' })
      .expect(400);

    await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '   ', description: 'x' })
      .expect(400);
  });

  it('rejects null title on patch', async () => {
    const token = await signupAndSignin('patchnull1');
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Tarefa', description: 'desc' })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: null })
      .expect(400);
  });

  it('edits and filters tasks', async () => {
    const token = await signupAndSignin('editor1');
    const created = await request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Limpar sala', description: 'bagunca' })
      .expect(201);

    await request(app.getHttpServer())
      .patch(`/tasks/${created.body.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Limpar quarto' })
      .expect(200);

    const filtered = await request(app.getHttpServer())
      .get('/tasks?search=sala&status=IN_PROGRESS')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(filtered.body).toHaveLength(0);

    const found = await request(app.getHttpServer())
      .get('/tasks?search=quarto&status=OPEN')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(found.body).toHaveLength(1);
  });

});

describe('Auth rate limit (e2e)', () => {
  let app: INestApplication<App>;
  let dbFile: string;

  beforeEach(async () => {
    dbFile = path.join(os.tmpdir(), `task-manager-test-${Date.now()}-${Math.random()}.sqlite`);
    process.env.DB_TYPE = 'sqljs';
    process.env.DB_FILE = dbFile;
    process.env.JWT_SECRET = 'test-secret';
    process.env.THROTTLE_TTL = '60000';
    process.env.THROTTLE_LIMIT = '5';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
    await app.init();
  });

  afterEach(async () => {
    await app.close();
    if (fs.existsSync(dbFile)) fs.unlinkSync(dbFile);
  });

  const creds = (u: string) => ({ username: u, password: 'Teste1234' });

  it('returns 429 on 6th signin attempt', async () => {
    await request(app.getHttpServer()).post('/auth/signup').send(creds('limit1')).expect(201);
    for (let i = 0; i < 5; i++) {
      await request(app.getHttpServer()).post('/auth/signin').send(creds('limit1')).expect(201);
    }
    await request(app.getHttpServer()).post('/auth/signin').send(creds('limit1')).expect(429);
  });
});
