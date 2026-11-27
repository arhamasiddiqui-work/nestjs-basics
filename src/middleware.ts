import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

// injecting in modules, nestmiddlware is used for middleware in helping with request and response and is  used with @Injectable decorator, middleware runs before a route handler is selected
@Injectable()
export class loggerClassMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log('Request...');
    next();
  }
}

// Functional middleware: use whenever u dont need any dependencies
export function loggerFunctionalMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  console.log('Request...');
  next();
}

// Error Handling: when a midware throws an exception
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!req.headers.authorization) {
      return next(new UnauthorizedException());
      // throw new Error('Unauthorized');
    }
    next();
  }
}

//Error Handling: if the middleware is async
@Injectable()
export class AuthAsyncMiddleware implements NestMiddleware {
  constructor(private readonly authService: AuthService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const authorization = req.headers.authorization;
    if (!authorization) {
      return next(new UnauthorizedException());
    }
    const user = await this.authService.verify(authorization);
    if (!user) {
      // throw new UnauthorizedException();
      return next(new UnauthorizedException()); //can also pass err to next
    }
    next();
  }
}
// making  AuthService available to AuthAsyncMiddleware
@Injectable()
class AuthService {
  verify(token: any): Promise<boolean> {
    return Promise.resolve(true);
  }
}
