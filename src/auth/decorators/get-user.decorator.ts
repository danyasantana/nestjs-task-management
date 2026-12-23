import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

export interface AuthenticatedUser {
  id: string;
  username: string;
}

export const GetUser = createParamDecorator(
  (_data: string, ctx: ExecutionContext): AuthenticatedUser | undefined => {
    if (ctx.getType<'http' | 'graphql'>() === 'graphql') {
      const gqlContext = GqlExecutionContext.create(ctx);
      return gqlContext.getContext<{ req: { user?: AuthenticatedUser } }>().req?.user;
    }
    const request = ctx.switchToHttp().getRequest<{
      user?: AuthenticatedUser;
    }>();
    return request.user;
  },
);
