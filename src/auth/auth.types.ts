import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AuthUserType {
  @Field()
  id: string;

  @Field()
  username: string;
}

@ObjectType()
export class AuthPayloadType {
  @Field()
  accessToken: string;
}
