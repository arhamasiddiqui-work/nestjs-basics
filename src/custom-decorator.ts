// Param decorator:  use in HTTP route handlers.
// @Req(), @Request() -> req
// @Response(), @Res() ->	res
// @Next()->next
// @Session()-> req.session
// @Param(param?:string) -> req.params / req.params[param]
// @Param(param?: string)	req.params / req.params[param]
// @Body(param?: string)	req.body / req.body[param]
// @Query(param?: string)	req.query / req.query[param]
// @Headers(param?: string)	req.headers / req.headers[param]

import {
  applyDecorators,
  Controller,
  createParamDecorator,
  ExecutionContext,
  Get,
  Injectable,
  SetMetadata,
  StandardSchemaValidationPipe,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import z from 'zod';
import { AuthGuard, RolesGuard } from './guards';
import { ApiBearerAuth } from '@nestjs/swagger';

// Custom decorator using createParamDecorator() its also generic so u can define like this to createParamDecorator<string>((data, ctx) => ...), eg:  @User() decorator and use wherver we want
export const User = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
  },
);
// using the @User() decorator
@Controller()
export class UsingUserDec {
  @Get()
  findOne(
    /* can apply a pipe directly to the custom decorator
    @User(new StandardSchemaValidationPipe({ validateCustomDecorators: true }))
     @User(new ValidationPipe({ validateCustomDecorators: true }))
    @User('email', { schema: z.email() }) email: string, */

    // normal decorator using
    @User()
    user: UserEntity,
  ) {
    console.log(user);
  }
}
@Injectable()
export class UserEntity {
  id: number;
  username: string;
}

// Passing data: if your decorator depends on some condition, use the data parameter to pass an argument
export const UserPassData = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;

    return data ? user?.[data] : user;
  },
);
// accessing the property through this decorator
@Controller()
export class UsingUserPassData {
  @Get()
  findOne(@UserPassData('firstName') firstName: string) {
    console.log(`Hi ${firstName}`);
  }
}

// applyDecorators() helper to compose multiple decorators
export function Auth(...roles: Role[]) {
  return applyDecorators(
    SetMetadata('roles', roles),
    UseGuards(AuthGuard, RolesGuard),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Unauthorized' }),
  );
}
//  then use this custom @Auth() decorator as
// @Get('users')
// @Auth('admin')
// findAllUser(){}
