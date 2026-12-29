import { Brackets, DataSource, Repository } from 'typeorm';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { Task } from './task-entity';
import { User } from '../auth/user.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { TaskStatus } from './task-status.enum';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';
import { AuthenticatedUser } from '../auth/decorators/get-user.decorator';

@Injectable()
export class TasksRepository extends Repository<Task> {
  constructor(@InjectDataSource() private dataSource: DataSource) {
    super(Task, dataSource.createEntityManager());
  }

  async getTasks(
    filterDto: GetTasksFilterDto,
    userId: string,
  ): Promise<Task[]> {
    const { status, search, page, limit } = filterDto;

    const query = this.createQueryBuilder('task')
      .leftJoinAndSelect('task.user', 'user')
      .where('user.id = :userId', { userId });

    if (status) {
      query.andWhere('task.status = :status', { status });
    }

    if (search) {
      query.andWhere(
        new Brackets((qb) => {
          qb.where('LOWER(task.title) LIKE LOWER(:search)', {
            search: `%${search}%`,
          }).orWhere('LOWER(task.description) LIKE LOWER(:search)', {
            search: `%${search}%`,
          });
        }),
      );
    }

    query.orderBy('task.createdAt', 'ASC').addOrderBy('task.id', 'ASC');

    if (limit) {
      query.take(limit);
      if (page) {
        query.skip((page - 1) * limit);
      }
    }

    const tasks = await query.getMany();
    return tasks;
  }

  async createTask(
    createTaskDto: CreateTaskDto,
    user: AuthenticatedUser,
  ): Promise<Task> {
    const { title, description } = createTaskDto;

    const userEntity = await this.dataSource
      .getRepository(User)
      .findOne({ where: { id: user.id } });

    if (!userEntity) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    const task = this.create({
      title,
      description,
      status: TaskStatus.OPEN,
      user: userEntity,
    });

    await this.save(task);
    return task;
  }
}
