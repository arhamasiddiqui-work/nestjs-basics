// The root module of the application.
import {
  DynamicModule,
  Global,
  Inject,
  Injectable,
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AppController, CatController } from './app.controller';
import { AppService } from './app.service';
import { ProfilesModule } from './profiles/profiles.module';
import {
  loggerClassMiddleware,
  loggerFunctionalMiddleware,
} from './middleware';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { HttpExceptionFilter } from './exceptionfilters';
import { ValidationPipe } from './pipes';
import { RolesGuard } from './guards';
import { LoggerInterceptor } from './interceptors';

//  Nest can determine which controllers to mount through @Module decorator.
@Module({
  imports: [ProfilesModule],
  controllers: [AppController],
  providers: [AppService],
  // exports:[]
})
// Global modules:  make a set of providers available everywhere out of the box (e.g., helpers or database connections)
@Global()
@Module({
  // controllers: [CatsController],
  // providers: [CatsService],
  // exports: [CatsService],
})
export class CatsModule {}

// applying middleware (loggerMiddleware) to (/cats) routes. restrict middleware to a particular request method by pass an object containing the route "path" and the request method to the forRoutes() "method"
@Module({ imports: [CatsModule] })
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // class middleware:
    consumer
      .apply(loggerClassMiddleware)
      // .forRoutes({ path: 'cats', method: RequestMethod.GET })
      // excluding routes from having midware applied
      .exclude({ path: 'cats', method: RequestMethod.GET }, 'cats/{*wildcard}')
      .forRoutes('cats');

    // functional middleware:
    consumer.apply(loggerFunctionalMiddleware).forRoutes(CatController);

    // multiple middleware:
    const helmet = (): any => {
      console.log('Middleware rough example 1 applied');
    };
    const cors = (): any => {
      console.log('Middleware rough example 2 applied');
    };
    consumer
      .apply(cors(), helmet(), loggerFunctionalMiddleware)
      .forRoutes(CatController);

    // route wildcard: the middleware runs for any route that starts with cats/, regardless of how many characters follow
    // .forRoutes({ path: 'cats/*wildcard', method: RequestMethod.ALL });
    // wrap the wildcard in braces to make it optional:
    // .forRoutes({ path: 'cats/{*wildcard}', method: RequestMethod.ALL });
  }
}

// register a global-scoped filter directly from any module for di(dependecy injection) :
@Module({
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class EgExcepModule {}

// register a global pipe directly from any module for di(dependecy injection)

// @Module({
//   providers: [{ provide: APP_PIPE, useClass: ValidationPipe }],
// })
// export class EgPipeModule {}

// register a global guard directly from any module for di(dependecy injection)
@Module({
  providers: [
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class EgGuardModule {}

// register a global interceptor directly from any module for di(dependecy injection)
@Module({
  providers:[
   {
     provide:APP_INTERCEPTOR,
    useClass:LoggerInterceptor
   }
  ]
})
export class EgInterceptionModule

// cat controller example
// @Module({
//   controllers: [CatController],
// })
// export class AppModule {}

// TypeScript types and interfaces are erased during compilation, so Nest can't reference them at runtime, use a string/symbol when registering a provider for an interface, custom provider
export interface LoggerService {
  log(message: string): void;
}
export const Logger_service = Symbol('Logger_service');
@Injectable()
export class Logger implements LoggerService {
  log(message: string) {}
}
@Injectable() //injecting a provider to @Inject decorator
export class ExampleService {
  constructor(@Inject(Logger_service) private readonly logger: LoggerService) {}
}
@Module({
  providers: [
    {
      provide: Logger_service,
      useClass: Logger,
    },
  ],
})
export class ExampleModule {}

// Dynamic modules:A module whose configuration can be supplied when importing it.
export const FEATURE_FLAGS = 'feature_flags';
// featureflagservice provider:
@Injectable()
export class FeatureFlagsService {
  constructor(
    // recieve the config through  @Inject
    @Inject(FEATURE_FLAGS) private readonly flag: Record<string, boolean>,
  ) {}

  isEnabled(flag: string): boolean {
    return this.flag[flag] ?? false;
  }
}
@Module({
  providers: [FeatureFlagsService],
  exports: [FeatureFlagsService],
})
export class ManageFeatureFlags {
  // forRoot( acting as a config func here and register as provider)
  static forRoot(flag: Record<string, boolean>): DynamicModule {
    return {
      module: ManageFeatureFlags,
      providers: [{ provide: FEATURE_FLAGS, useValue: flag }],
    };
  }
}

//another module importing ManageFeatureFlags using .forRoot(with config values)
@Module({
  imports: [
    ManageFeatureFlags.forRoot({
      newCheckout: true,
      betadashboard: false,
    }),
  ],
  exports: [ManageFeatureFlags],
})
// Shares the configured module with other modules
export class CoreModule {}
