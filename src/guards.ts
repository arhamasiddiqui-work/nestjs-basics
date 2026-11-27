import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Injectable,
  Post,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { CreateCatDto } from './dto-cats/create-cat.dto';

// Guards determine whether a given request will be handled by the route handler, based on conditions present at runtime (such as permissions, roles, or ACLs) implements the CanActivate interface and a method canActivate (ctx: ExecutionContext).Guards are executed after all middleware, but before any interceptor or pipe. Guards are same as middleware but the difference is that midware is context-blind dont know which handler will be executed after it calls next() while guards have access to ExecutionContext instance. often referred to as auth guard

// Authorization guard
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const req = context.switchToHttp().getRequest();
    return validateRequest(req);
  }
}

// Role-based authentication
@Injectable()
export class RolesGuard implements CanActivate {
  //
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(RolesDec, context.getHandler());
    if (!roles) {
      return true;
    }
    // fake/mock user
    const user = {
      id: 1,
      roles: ['admin'],
      username: 'John',
    };
    // for real application
    // const req = context.switchToHttp().getRequest();
    // const user = req.user;
    return matchRoles(roles, user.roles);
  }
}
function matchRoles(roles: string[], userRoles: string[]): boolean {
  return roles.some((role) => userRoles.includes(role));
}

// create a @Roles() decorator with the Reflector.createDecorator() method
// export const Roles = Reflector.createDecorator<string[]>();

// using the @Roles() decorator/ @SetMetadata
@Controller()
export class RolesDec {
  @Post()
  //   @Roles(['admin'])
  //   instead of Reflector.createDecorator<string[]>() we can use @SetMetadata
  @SetMetadata('roles', ['admin'])
  create(@Body() createCatDto: CreateCatDto) {
    this.create(createCatDto);
  }
}

// Binding guards: guards can be any scoped controller, global, method
@Controller('cats')
@UseGuards(RolesGuard) // @UseGuards-> binds guards to the scope of the controller or method
export class CatsController {}
