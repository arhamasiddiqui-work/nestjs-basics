// The entry file of the application. It uses NestFactory to create a Nest application instance.
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
// import ObserveInstrument from '@nestjs/observe';
import qs from 'querystring';
import { loggerFunctionalMiddleware } from './middleware';
import { HttpExceptionFilter } from './exceptionfilters';
import { ValidationPipe } from '@nestjs/common';
import { RolesGuard } from './guards';
import { LoggerInterceptor } from './interceptors';

async function bootstrap() {
  //  NestFactory to create an application instance.
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

// using node adapter,runs nest directly on node:http module
const port = process.env.PORT ?? 3000;
async function bootstrap2() {
  const app = await NestFactory.create<NestNodeApplication>(
    AppModule,
    // routeConflictPolicy : NestJS handles conflicting routes
    // duplicate: 'error' → Throws an error. Two routes share an identical method, path, host, and version.
    // shadow: 'warn' → Shows a warning when one route shadows (takes precedence over or makes another route unreachable) another route, Two route patterns can match the same request (e.g, /users/me and /users/:id)
    // {
    //   routeConflictPolicy: { duplicate: 'error', shadow: 'warn' },
    // },

    // Node adapter takes the querystringParser option directly:
    new NodeAdapter({ querystringParser: (str) => qs.parse(str) }),
    // { abortOnError: false }-> ignore errors mostly used for exitcode1

    //observing routes in production under traffic
    // { instrument: ObserveInstrument },
  );

  // use the extended parser, which supports rich query objects:
  // app.set('query parser', 'extended');

  // To bind middleware to every registered route at once
  // app.use(loggerFunctionalMiddleware);

  // global-scoped filter
  // app.useGlobalFilters(new HttpExceptionFilter());

  // global-scoped pipes
  // app.useGlobalPipes(new ClassValidatorPipe());

  // global-scoped guard
  // app.useGlobalGuards(new RolesGuard());

  // global interceptor
  // app.useGlobalInterceptors(new LoggerInterceptor());

  // localhost:3000
  await app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
  });
}
bootstrap2();
