import {
  ArgumentsHost,
  BadRequestException,
  Body,
  Catch,
  Controller,
  ExceptionFilter,
  ForbiddenException,
  Get,
  HttpException,
  HttpStatus,
  Post,
  UseFilters,
} from '@nestjs/common';
import { CreateCatDto } from './dto-cats/create-cat.dto';
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core';

// Built in exceptions filters:
// Throwing standard exceptions: HttpException
@Controller('cats')
export class CatController {
  //  e.g: the response of this method will look like this
  /*{
  "statusCode": 403,
  "message": "Forbidden"
}*/
  @Get()
  findAll() {
    throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);
  }

  // an example that overrides the entire response body: the response will be like this
  /*{
  "status": 403,
  "error": "custom message"
}*/
  @Get()
  findAll2() {
    try {
      await this.findAll2();
    } catch (error) {
      throw new HttpException(
        {
          status: HttpStatus.FORBIDDEN,
          error: 'custom message',
        },
        HttpStatus.FORBIDDEN,
        {
          cause: error,
        },
      );
    }
  }

  //   using custom exception here:
  @Get()
  findAll3() {
    throw new ForbiddenExceptionCustom();
  }

  //the response will look like this
  /*{
  "message": "Something bad happened",
  "error": "Some error description",
  "statusCode": 400
}*/

  @Get()
  builtInExc() {
    throw new BadRequestException('Something bad happened', {
      cause: new Error(),
      description: 'Some error description',

      // Machine-readable error codes: errorCode through option param
      errorCode: 'SOMETHING_BAD_HAPPENED',
    });
  }
}
// Custom exceptions e.g : using this in controller
export class ForbiddenExceptionCustom extends HttpException {
  constructor() {
    super('Forbidden', HttpStatus.FORBIDDEN);
  }
}

//Exception filters: full control over the exceptions layer, can be scoped at different levels: method-scoped (a method of a controller, resolver, or gateway), controller-scoped, or global-scoped.
//@Catch(HttpException) binds the required metadata to the exception filter
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const status = exception.getStatus();

    res.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }
}
// Binding filters:  bind our new HttpExceptionFilter to the create()
@Controller('cats')
export class CatsController {
  @Post()
  //method-scoped filter
  @UseFilters(HttpExceptionFilter)
  create(@Body() createCatDto: CreateCatDto) {
    throw new ForbiddenException();
  }
}
//controller-scroped filter: sets up filter for every route handler defined inside the controller
@Controller('cats')
@UseFilters(HttpExceptionFilter)
export class CatControllers2 {}

// Catch everything:  catch every unhandled exception, regardless of its type, leave the @Catch() decorator's parameter list empty @Catch()
@Catch()
export class CatchEverythingFilter implements ExceptionFilter {
  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}
  catch(exc: unknown, host: ArgumentsHost) {
    // In certain situations `httpAdapter` might not be available in the
    // constructor, so resolve it here.
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    const httpStatus =
      exc instanceof HttpException
        ? exc.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const resBody = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: httpAdapter.getRequestUrl(ctx.getRequest()),
    };
    httpAdapter.reply(ctx.getResponse(), resBody, httpStatus);
  }
}

// Inheritance: , extend BaseExceptionFilter and call the inherited  catch() method
@Catch()
export class AllExceptionsFilter extends BaseExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    super.catch(exception, host);
  }
}

// Tracking errors in production: The usual approach is to log the stack trace and search for it later, e.g: src/orders/orders.service.ts:35, and the surrounding lines are shown inline, so you can read the failing code in the error card without cloning anything
