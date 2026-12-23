import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersRepository } from './users.repository';

jest.mock('bcrypt');
jest.mock('@nestjs/jwt', () => ({
  JwtService: class JwtService {},
}));

describe('AuthService', () => {
  let authService: AuthService;
  let usersRepository: { createUser: jest.Mock; findOne: jest.Mock };
  let jwtService: { sign: jest.Mock };

  beforeEach(async () => {
    usersRepository = { createUser: jest.fn(), findOne: jest.fn() };
    jwtService = { sign: jest.fn() };

    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersRepository, useValue: usersRepository },
        { provide: JwtService, useValue: jwtService },
      ],
    }).compile();

    authService = module.get(AuthService);
  });

  describe('signUp', () => {
    it('delegates to UsersRepository.createUser', async () => {
      usersRepository.createUser.mockResolvedValue(undefined);
      const dto = { username: 'alice1', password: 'Teste1234' };

      await expect(authService.signUp(dto)).resolves.toBeUndefined();
      expect(usersRepository.createUser).toHaveBeenCalledWith(dto);
    });
  });

  describe('signIn', () => {
    it('returns a JWT when credentials are valid', async () => {
      usersRepository.findOne.mockResolvedValue({ id: 'u1', username: 'alice1', password: 'hashed' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      jwtService.sign.mockReturnValue('jwt-token');

      await expect(authService.signIn({ username: 'alice1', password: 'Teste1234' })).resolves.toBe(
        'jwt-token',
      );
      expect(usersRepository.findOne).toHaveBeenCalledWith({ where: { username: 'alice1' } });
      expect(bcrypt.compare).toHaveBeenCalledWith('Teste1234', 'hashed');
      expect(jwtService.sign).toHaveBeenCalledWith({ id: 'u1', username: 'alice1' });
    });

    it('throws UnauthorizedException when user does not exist', async () => {
      usersRepository.findOne.mockResolvedValue(null);

      await expect(authService.signIn({ username: 'alice1', password: 'Teste1234' })).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(jwtService.sign).not.toHaveBeenCalled();
    });

    it('throws UnauthorizedException when password is invalid', async () => {
      usersRepository.findOne.mockResolvedValue({ id: 'u1', username: 'alice1', password: 'hashed' });
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.signIn({ username: 'alice1', password: 'wrong' })).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(jwtService.sign).not.toHaveBeenCalled();
    });
  });
});
