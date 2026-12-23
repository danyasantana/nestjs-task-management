import { ParseUUIDPipe, UseGuards } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { TasksService } from './tasks.service';
import { TaskType } from './task.types';
import { TaskStatus } from './task-status.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AuthenticatedUser, GetUser } from '../auth/decorators/get-user.decorator';
import { CreateTaskInput } from './dto/create-task.input';
import { UpdateTaskInput } from './dto/update-task.input';
import { UpdateTaskStatusInput } from './dto/update-task-status.input';
import { GetTasksFilterInput } from './dto/get-tasks-filter.input';

@UseGuards(JwtAuthGuard)
@Resolver(() => TaskType)
export class TasksResolver {
  constructor(private tasksService: TasksService) {}

  @Query(() => [TaskType])
  tasks(
    @GetUser() user: AuthenticatedUser,
    @Args('filter', { nullable: true }) filter?: GetTasksFilterInput,
  ) {
    return this.tasksService.getTasks(filter ?? {}, user);
  }

  @Query(() => TaskType)
  task(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string, @GetUser() user: AuthenticatedUser) {
    return this.tasksService.getTaskById(id, user);
  }

  @Mutation(() => TaskType)
  createTask(
    @Args('input') input: CreateTaskInput,
    @GetUser() user: AuthenticatedUser,
  ) {
    return this.tasksService.createTask(input, user);
  }

  @Mutation(() => TaskType)
  updateTask(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateTaskInput,
    @GetUser() user: AuthenticatedUser,
  ) {
    return this.tasksService.updateTask(id, input, user);
  }

  @Mutation(() => TaskType)
  updateTaskStatus(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') input: UpdateTaskStatusInput,
    @GetUser() user: AuthenticatedUser,
  ) {
    return this.tasksService.updateTaskStatus(id, input.status, user);
  }

  @Mutation(() => Boolean)
  async deleteTask(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @GetUser() user: AuthenticatedUser,
  ) {
    await this.tasksService.deleteTask(id, user);
    return true;
  }
}
