import { DataSource, Repository } from 'typeorm';
import { User } from './user.entity';
import { AuthCredentialsDto } from './dto/auth-credentials.dto';
import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersRepository extends Repository<User> {
  constructor(@InjectDataSource() private dataSource: DataSource) {
    super(User, dataSource.createEntityManager());
  }
  async createUser(authCredentialsDto: AuthCredentialsDto): Promise<void> {
    const { username, password } = authCredentialsDto;

    //hash
    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = this.create({ username, password: hashedPassword });

    try {
      await this.save(user);
    } catch (error: unknown) {
      const code =
        error && typeof error === 'object' && 'code' in error
          ? (error as { code: unknown }).code
          : undefined;
      const driverCode =
        error && typeof error === 'object' && 'driverError' in error
          ? (error as { driverError?: { code?: unknown } }).driverError?.code
          : undefined;
      const errno =
        error && typeof error === 'object' && 'errno' in error
          ? (error as { errno: unknown }).errno
          : undefined;

      // Postgres: 23505, SQLite/sql.js: SQLITE_CONSTRAINT / 19
      if (code === '23505' || code === 'SQLITE_CONSTRAINT' || errno === 19 || driverCode === '23505') {
        //duplicate username
        throw new ConflictException('Nome de usuário já existe');
      } else {
        throw new InternalServerErrorException();
      }
    }
  }
}
