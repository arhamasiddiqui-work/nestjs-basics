// A basic service/provider with a single method. thn register/export in module
import { Inject, Injectable, Optional, Scope } from '@nestjs/common';
import { Cat } from './dto-cats/catinterface';

// injected as a dependency, which lets objects form relationships with each other.
// @Injectable()
// export class AppService {
//   getHello(): string {
//     return 'Hello World!';
//   }
// }

// e.g: cats servicewith one property & 2 methods and now use it in catcontroller, the service is injected through a  constructor
@Injectable()
export class CatService {
  private readonly cat: Cat[] = [];

  create(cat: Cat) {
    this.cat.push(cat);
  }

  findAll(): Cat[] {
    return this.cat;
  }
}

//scope providers: can also be used in controllers
// DEFAULT(singleton-> one object/instance rather than multiple): One provider instance is shared across the entire application and lives as long as the application.
// REQUEST: A new provider instance is created for each incoming request and destroyed after the request is processed.
// TRANSIENT: A new provider instance is created for every consumer that injects it. Instances are not shared between consumers.
@Injectable({ scope: Scope.REQUEST })
export class CatsService {}

// Optional provider @Optional: e.g: some dependencies r not required   e.g: used for class depending on configuration object, This example injects a custom provider, so it passes the HTTP_OPTIONS custom token to @Inject()
@Injectable()
export class HttpService<T> {
  // Dependency Injection process
  constructor(@Optional() @Inject('HTTP_OPTIONS') private httpClient: T) {}
}
