import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { TaskStatus } from './task-status.enum';

registerEnumType(TaskStatus, { name: 'TaskStatus' });

@ObjectType()
export class TaskType {
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => TaskStatus)
  status: TaskStatus;
}
