import {
  Body,
  CallHandler,
  CanActivate,
  Controller,
  createParamDecorator,
  ExecutionContext,
  Get,
  Injectable,
  Module,
  NestInterceptor,
  NestMiddleware,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { IsBoolean, IsNotEmpty, IsString } from 'class-validator';
import { NextFunction, Request, Response } from 'express';
import { Observable, tap } from 'rxjs';

//  controller: handles incoming HTTP requests & response such as @get, @post, etc
@Controller('tasks')
export class TaskController {
  // dependency injection process
  constructor(private tasksService: TaskService) {}

  @Get(':id')
  findOneInTask(@Param('id') id: number) {
    return `Task ${id}`;
  }
  @Post()
  create(@Body() body: { title: string }) {
    return this.tasksService.create(body.title);
  }
}

// providers/service: handles business logic & reusable functionality
@Injectable()
export class TaskService {
  create(title: string) {
    return { id: 1, title, completed: false };
  }
}

// Modules: orgnaizing application & connects related components
@Module({
  controllers: [TaskController],
  providers: [TaskService],
  exports: [], //other modules can import or use this module
  imports: [], // modules this module depend on
})
export class TaskModule {}

// Middlewares: process req before route handlers, b/w req-res cycle, runs for all routes
@Injectable()
export class LogReqMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(req.method, req.url);
    res.send('Middleware');
    next();
  }
}

// Exception Filters —— deciding how an uncaught exception should be handled and represented in a response
@Controller('tasks')
export class ExceptionFilterTask {
  @Get()
  findAll() {
    throw new NotFoundException('Task not found');
  }
}

// Pipes: Validation and transformation.
// Example: Validation
@Controller('tasks')
export class PipesTask {
  constructor(private tasksService: TaskService) {}

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return `Task ${id}`;
  }

  @Post()
  create(@Body() body: CreateTaskDto) {
    return this.tasksService.create(body.title);
  }
}
// Example: DTO validation and use in controller
export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsBoolean()
  completed: boolean;
}

// Guards: Controlling access to route, determines whether a request is allowed to continue to a route handler
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    // ExecutionContext: provides information about the current execution context including handler & class
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const req: unknown = context.switchToHttp().getRequest();

    return Boolean(req.user);
  }
}
// binding guard to controller
@Controller()
@UseGuards(AuthGuard)
export class BindGuard {
  @Get()
  getProfile() {
    return 'your profile';
  }
}

// Interceptors: wrapping req/res handling e.g:measure the res time of all api endpoints
@Injectable()
export class LogInterceptor implements NestInterceptor {
  intercept(
    context: ExecutionContext,
    //uses RxJS Observ... to process the handler result
    next: CallHandler,
  ): Observable<any> | Promise<Observable<any>> {
    console.log('Before');
    const now = Date.now();
    return next.handle().pipe(
      tap(() => {
        console.log(`After ${Date.now() - now}`);
      }),
    );
  }
}
// binding interceptor to controller
@Controller()
@UseInterceptors(LogInterceptor)
export class BindInterceptor {
  @Get()
  getProfile() {
    return 'your profile';
  }
}

// Custom Decorators — Creating reusable metadata and parameter extraction
export const CurrUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    return req.user;
  },
);
// binding decorator to controller
@Controller()
export class CustomDecorator {
  @Get()
  getProfile(@CurrUser() user: User) {
    return user;
  }
}
export class User {
  id: number;
  username: string;
}
