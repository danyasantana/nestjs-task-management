import { Field, InputType } from '@nestjs/graphql';
import { IsEnum } from 'class-validator';
import { TaskStatus } from '../task-status.enum';

@InputType()
export class UpdateTaskStatusInput {
  @Field(() => TaskStatus)
  @IsEnum(TaskStatus)
  status: TaskStatus;
}
