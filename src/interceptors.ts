// interceptor is a class annotated with the @Injectable() decorator that implements the NestInterceptor interface and a method interceptor(ctx:ExecutionContext, next:CallHandler) and callback handle() which return Observable and its imp without it the route handler method wont be executed if we dont call handle in intercept. they bind extra logic before or after method execution, transform the result returned from a function,

import {
  BadGatewayException,
  CallHandler,
  Controller,
  ExecutionContext,
  Injectable,
  NestInterceptor,
  RequestTimeoutException,
  UseInterceptors,
} from '@nestjs/common';
import {
  catchError,
  map,
  Observable,
  of,
  tap,
  throwError,
  timeout,
  TimeoutError,
} from 'rxjs';

@Injectable()
export class LoggerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    console.log('Before');

    const now = Date.now();
    return next
      .handle()
      .pipe(tap(() => console.log(`After ${Date.now() - now}ms`)));
  }
}

// Binding interceptors
@Controller('interceptor')
@UseInterceptors(LoggerInterceptor)
export class BindInterc {}

// response mapping: transform with map()
export interface Reponse<T> {
  data: T;
}
@Injectable()
export class TrnasformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<Response<T>> {
    return next.handle().pipe(map((data) => ({ data })));
  }
}

// replace every null response value with an empty string ''
@Injectable()
export class ExcludeNullInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(map((val): any => (val === null ? '' : val)));
  }
}

// overriding thrown exceptions: using catchError() & throwError()
@Injectable()
export class ErrorsInterceptor implements NestInterceptor {
  intercept(ctx: ExecutionContext, next: CallHandler): Observable<any> {
    return next
      .handle()
      .pipe(catchError((err) => throwError(() => new BadGatewayException())));
  }
}

// Stream overriding:  cache interceptor that returns its response from a cache return a new steam by of([])
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const isCached = true;
    if (isCached) {
      return of([]);
    }
    return next.handle();
  }
}

//  handling timeouts on route requests. If an endpoint doesn't return anything within a given period, you want to terminate the request with an error response.
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      timeout(5000),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(() => new RequestTimeoutException());
        }
        return throwError(() => err);
      }),
    );
  }
}
