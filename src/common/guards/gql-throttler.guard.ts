import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  protected getRequestResponse(context: ExecutionContext) {
    if (context.getType<'http' | 'graphql'>() === 'graphql') {
      const gql = GqlExecutionContext.create(context).getContext<{ req: any; res: any }>();
      return { req: gql.req, res: gql.res ?? { header: () => undefined } };
    }
    return super.getRequestResponse(context);
  }
}
