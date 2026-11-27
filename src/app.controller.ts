// A basic controller with a single route,
// responsible for handling incoming req & sending res back to client,
// a controller uses @Controller() decorator to define a basic controller the method decorators having methods their names can be arbitrary(can be anything)
import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HostParam,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Redirect,
  Req,
  Res,
} from '@nestjs/common';
import { AppService, CatService } from './app.service';
import { type Response, type Request } from 'express';
// import { Observable, of } from 'rxjs';
import { CreateCatDto } from './dto-cats/create-cat.dto';
import { UpdateCatDto, UpdatePartialCatDto } from './dto-cats/update-cat.dto';
import { Cat } from './dto-cats/catinterface';

// eg: Since the example sets a prefix (cats) for controller and no path in the method decorator, Nest maps GET /cats requests to this handler. If the method decorator also specified a path, such as @Get('breed'), the resulting route would be GET /cats/breed.
// @Controller('cats')
// export class CatsController {
//   // @Get method decorator
//   @Get()
//   // Standard (recommended) way of manipulating response:
//   findAll(): string {
//     return 'This action returns all cats';
//   }

//   // Library-specific way of manipulating response
//   // findAll(@Res() res: Response): Response {
//   //   return res.status(200).send('This action returns all cats');
//   // }

//   // Library-specific way of Req object
//   // findAll(@Req() req: Request): string {
//   //   return 'This action returns all cats';
//   // }

//   // @Post method decorator
//   @Post()
//   // Status code
//   @HttpCode(204)
//   // Response headers
//   @Header('Cache-Control', 'no-store')
//   create(): string {
//     return 'This action adds a new cat';
//   }

//   // using @Body decorator to extract request body
//   @Post()
//   createCat(@Body() createCatDto: CreateCatDto) {
//     return `This action adds a new cat ${createCatDto.name}`;
//   }

//   // using @Query decorator to extract query params
//   // @Get()
//   // findAll(@Query('age') age: number, @Query('breed') breed: string) {
//   //   return `This action returns all cats by age: ${age} & breed: ${breed}`;
//   // }

//   // Redirection-> @Redirect(url, statuscode)
//   @Get()
//   @Redirect('https://nestjs.com', 301)

//   //Route parameters-> @Param()
//   @Get(':id')
//   // findOne(@Param() params: any): string {
//   //   console.log(params.id);
//   //   return `This action returns a #${params.id} cat`;
//   // }
//   findOne(@Param('id') id: string): string {
//     return `This action returns a #${id} cat`;
//   }

//   // asynchronous method always return a promise
//   // @Get()
//   // async findAll(): Promise<any[]> {
//   //   return [];
//   // }

//   //attaching standard schema with @Body(),@Query(),@Param(),@RawBody()
//   // @Post()
//   // create(@Body({ schema: CreateCatSchema }) createCatDto: CreateCatDto) {
//   //   return this.catsService.create(createCatDto);
//   // }
//   // @Get(':id')
//   // findOne(@Param('id', { schema: z.coerce.number().int().positive() })
//   //   id: number) {
//   //   return this.catsService.findOne(id);
//   // }
// }

/*All method decorators: controller must be exported in the app-module as well so nestjs must know about it */
@Controller('cats')
export class CatController {
  constructor(private readonly catService: CatService) {}

  @Post()
  create(@Body() createCatDto: CreateCatDto) {
    this.catService.create(createCatDto);
    return 'This action adds a new cat';
  }

  @Get()
  findAll(): Promise<Cat[]> {
    return this.catService.findAll();
  }

  // @Get()
  // findAll(@Query() query: ListAllEntities) {
  //   return `This action returns all cats (limit : ${query.limit} items)`;
  // }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return `This action returns a #${id} cat`;
  }

  @Put(':id')
  updateEntire(@Param('id') id: string, @Body() updateCatDto: UpdateCatDto) {
    return `This action updates a  whole #${id} cat`;
  }

  @Patch(':id')
  updatePartial(
    @Param('id') id: string,
    @Body() updateCatDto: UpdatePartialCatDto,
  ) {
    return `This action updates a partial #${id} cat`;
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return `This action removes a #${id} cat`;
  }
}

// Sub domain routing:  The `host` option specifies which HTTP host must match the incoming request's host for this controller to handle it. Here, only requests with the host `admin.example.com` will match.This mean controller only handles requests sent to admin.example.com. Requests coming from other domains will not be handled by this controller.
@Controller({ host: 'admin.example.com' })
export class AdminController {
  @Get()
  index(): string {
    return 'Admin';
  }
}

// access host parameters declared this way with the @HostParam()
@Controller({ host: ':acc.example.com' })
export class AccController {
  @Get()
  getInfo(@HostParam('acc') acc: string) {
    return acc;
  }
}

// PREVIOUS CODE 1 year ago
// @Controller()
// export class AppController {
//   constructor(private readonly appService: AppService) {}

//   @Get()
//   getHello(): string {
//     return this.appService.getHello();
//   }
// }

