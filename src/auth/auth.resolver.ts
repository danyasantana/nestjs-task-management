import { UseGuards } from '@nestjs/common';
import { Args, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { AuthPayloadType, AuthUserType } from './auth.types';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { AuthenticatedUser, GetUser } from './decorators/get-user.decorator';
import { AuthCredentialsInput } from './dto/auth-credentials.input';
import { GqlThrottlerGuard } from '../common/guards/gql-throttler.guard';

@Resolver()
export class AuthResolver {
  constructor(private authService: AuthService) {}

  @UseGuards(GqlThrottlerGuard)
  @Mutation(() => Boolean)
  async signUp(@Args('input') input: AuthCredentialsInput): Promise<boolean> {
    await this.authService.signUp(input);
    return true;
  }

  @UseGuards(GqlThrottlerGuard)
  @Mutation(() => AuthPayloadType)
  async signIn(@Args('input') input: AuthCredentialsInput): Promise<AuthPayloadType> {
    const accessToken = await this.authService.signIn(input);
    return { accessToken };
  }

  @UseGuards(JwtAuthGuard)
  @Query(() => AuthUserType)
  me(@GetUser() user: AuthenticatedUser): AuthUserType {
    return user;
  }
}
