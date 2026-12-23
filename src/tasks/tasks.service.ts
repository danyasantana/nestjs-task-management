import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskStatus } from './task-status.enum';
import { CreateTaskDto } from './dto/create-task.dto';
import { GetTasksFilterDto } from './dto/get-tasks-filter.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './task-entity';
import { TasksRepository } from './tasks-repository';
import { AuthenticatedUser } from '../auth/decorators/get-user.decorator';

@Injectable()
export class TasksService {
  constructor(private tasksRepository: TasksRepository) {}

  getTasks(
    filterDto: GetTasksFilterDto,
    user: AuthenticatedUser,
  ): Promise<Task[]> {
    return this.tasksRepository.getTasks(filterDto, user.id);
  }

  async getTaskById(id: string, user: AuthenticatedUser): Promise<Task> {
    const found = await this.tasksRepository.findOne({
      where: { id },
      relations: { user: true },
    });

    if (!found || found.user.id !== user.id) {
      throw new NotFoundException('Tarefa não encontrada.');
    }

    return found;
  }

  async createTask(
    createTaskDto: CreateTaskDto,
    user: AuthenticatedUser,
  ): Promise<Task> {
    return this.tasksRepository.createTask(createTaskDto, user);
  }

  async deleteTask(id: string, user: AuthenticatedUser): Promise<void> {
    const task = await this.getTaskById(id, user);

    await this.tasksRepository.remove(task);
  }

  async updateTaskStatus(
    id: string,
    status: TaskStatus,
    user: AuthenticatedUser,
  ): Promise<Task> {
    const task = await this.getTaskById(id, user);

    task.status = status;
    await this.tasksRepository.save(task);

    return task;
  }

  async updateTask(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: AuthenticatedUser,
  ): Promise<Task> {
    const task = await this.getTaskById(id, user);
    const { title, description } = updateTaskDto;

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;

    await this.tasksRepository.save(task);
    return task;
  }
}
