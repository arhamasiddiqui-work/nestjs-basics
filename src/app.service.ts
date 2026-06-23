import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Hello World!';
  }
  getBoot(): string {
    return 'Hello Boot Hi You!';
  }
}
