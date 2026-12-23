import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { TaskStatus } from './task-status.enum';
import { TasksRepository } from './tasks-repository';
import { TasksService } from './tasks.service';

describe('TasksService', () => {
  let tasksService: TasksService;
  let tasksRepository: {
    getTasks: jest.Mock;
    findOne: jest.Mock;
    createTask: jest.Mock;
    remove: jest.Mock;
    save: jest.Mock;
  };

  const user = { id: 'user-1', username: 'alice1' };

  beforeEach(async () => {
    tasksRepository = {
      getTasks: jest.fn(),
      findOne: jest.fn(),
      createTask: jest.fn(),
      remove: jest.fn(),
      save: jest.fn(),
    };

    const module = await Test.createTestingModule({
      providers: [TasksService, { provide: TasksRepository, useValue: tasksRepository }],
    }).compile();

    tasksService = module.get(TasksService);
  });

  it('getTasks delegates to repository with filter and user id', async () => {
    const filter = { status: TaskStatus.OPEN, search: 'abc' };
    const result = [{ id: 't1' }];
    tasksRepository.getTasks.mockResolvedValue(result);

    await expect(tasksService.getTasks(filter, user)).resolves.toBe(result);
    expect(tasksRepository.getTasks).toHaveBeenCalledWith(filter, 'user-1');
  });

  it('getTaskById returns task owned by user', async () => {
    const task = { id: 't1', user: { id: 'user-1' } };
    tasksRepository.findOne.mockResolvedValue(task);

    await expect(tasksService.getTaskById('t1', user)).resolves.toBe(task);
    expect(tasksRepository.findOne).toHaveBeenCalledWith({ where: { id: 't1' }, relations: { user: true } });
  });

  it('getTaskById throws NotFoundException when task does not exist', async () => {
    tasksRepository.findOne.mockResolvedValue(null);
    await expect(tasksService.getTaskById('missing', user)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('getTaskById throws NotFoundException when task belongs to another user', async () => {
    tasksRepository.findOne.mockResolvedValue({ id: 't1', user: { id: 'other-user' } });
    await expect(tasksService.getTaskById('t1', user)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('createTask delegates to repository', async () => {
    const dto = { title: 'Title', description: 'Desc' };
    const task = { id: 't1', ...dto };
    tasksRepository.createTask.mockResolvedValue(task);

    await expect(tasksService.createTask(dto, user)).resolves.toBe(task);
    expect(tasksRepository.createTask).toHaveBeenCalledWith(dto, user);
  });

  it('deleteTask removes the owned task', async () => {
    const task = { id: 't1', user: { id: 'user-1' } };
    tasksRepository.findOne.mockResolvedValue(task);
    tasksRepository.remove.mockResolvedValue(undefined);

    await expect(tasksService.deleteTask('t1', user)).resolves.toBeUndefined();
    expect(tasksRepository.remove).toHaveBeenCalledWith(task);
  });

  it('updateTaskStatus updates and saves the owned task', async () => {
    const task = { id: 't1', status: TaskStatus.OPEN, user: { id: 'user-1' } };
    tasksRepository.findOne.mockResolvedValue(task);
    tasksRepository.save.mockResolvedValue(task);

    const result = await tasksService.updateTaskStatus('t1', TaskStatus.DONE, user);

    expect(result.status).toBe(TaskStatus.DONE);
    expect(tasksRepository.save).toHaveBeenCalledWith(task);
  });

  it('updateTask updates provided fields only', async () => {
    const task = { id: 't1', title: 'Old', description: 'Old desc', user: { id: 'user-1' } };
    tasksRepository.findOne.mockResolvedValue(task);
    tasksRepository.save.mockResolvedValue(task);

    const result = await tasksService.updateTask('t1', { title: 'New' }, user);

    expect(result.title).toBe('New');
    expect(result.description).toBe('Old desc');
    expect(tasksRepository.save).toHaveBeenCalledWith(task);
  });
});
