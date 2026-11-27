import {
  ArgumentMetadata,
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpStatus,
  Injectable,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  PipeTransform,
  Post,
  Put,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { CreateCatDto } from './dto-cats/create-cat.dto';
import z, { ZodType } from 'zod';
import { IsInt, IsString } from 'class-validator';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

// rough service example for working not related to pipes
@Injectable()
export class AnyService {
  findOne(id: any) {
    return `This action returns ${id} anything`;
  }
  create(createCatDto: CreateCatDto) {
    return createCatDto;
  }
  update(id: any, createCatDto: CreateCatDto) {
    return `This action updates ${id} anything`;
  }
}

// pipes are used to validate data or for transformation of data, annotated with @Injectable that implement PipeTransform

// built-in ValidationPipe
@Controller()
export class BuiltInPipeEg {
  @Post()
  creeate(@Body(new ValidationPipe()) createcatdto: CreateCatDto) {
    return createcatdto;
  }
}

// Binding pipes
@Controller()
export class BindPipes {
  constructor(private readonly anyService: AnyService) {}

  // passed a class ParseIntPipe:
  // @Get(':id')
  // findOne(@Param('id', ParseIntPipe) id: number) {
  //   return this.anyService.findOne(id);
  // }

  // passed a instance if we want to customize behavior by options
  // @Get(':id')
  // findOne(
  //   @Param(
  //     'id',
  //     new ParseIntPipe({ errorHttpStatusCode: HttpStatus.NOT_ACCEPTABLE }),
  //   )
  //   id: number,
  // ) {
  //   return this.anyService.findOne(id);
  // }

  // ParseUUIDPipe to verify that a string parameter is a UUID:
  @Get(':uuid')
  findOne(@Param('uuid', new ParseUUIDPipe()) uuid: string) {
    return this.anyService.findOne(uuid);
  }
}

// custom transformation pipe.
@Injectable()
export class ParseIntPipeEg implements PipeTransform<string, number> {
  transform(value: string, metadata: ArgumentMetadata): number {
    const val = parseInt(value, 10);
    if (isNaN(val)) {
      throw new BadRequestException('Validation failed');
    }
    return val;
  }
}
// binding the custom transformation pipe
@Controller()
export class CustomPipeEg {
  constructor(private readonly anyService: AnyService) {}
  @Get(':id')
  findOne(@Param('id', new ParseIntPipeEg()) id: number) {
    return this.anyService.findOne(id);
  }
}

// Object schema validation using zod
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodType) {}
  transform(val: unknown, metadata: ArgumentMetadata) {
    try {
      const parsedVal = this.schema.parse(val);
      return parsedVal;
    } catch (err) {
      throw new BadRequestException('Validation failed');
    }
  }
}
// example Zod schema
export const createCatSchema = z.object({
  name: z.string(),
  age: z.number(),
  breed: z.string(),
});
export type CreateCatDto = z.infer<typeof createCatSchema>;

// Schema based validation: @UsePipes(), or built-in: StandardSchemaValidationPipe
@Controller()
export class ZodValidationPipesEg {
  constructor(private readonly anyService: AnyService) {}

  /* how to do: Create an instance of the e.g: ZodValidationPipe
Pass the context-specific Zod schema to the pipe's constructor
Bind the pipe to the method*/
  @Post()
  // Bind the pipe we created
  @UsePipes(new ZodValidationPipe(createCatSchema))
  create(@Body() createCatDto: CreateCatDto) {
    this.anyService.create(createCatDto);
  }

  // binding zodvalidationpipe to specific parameters
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body(new ZodValidationPipe(createCatSchema)) body: CreateCatDto,
  ): Promise<void> {
    this.anyService.update(id, body);
  }
}

// Class validator decorator / Decorator-based validation
@Controller()
export class ClassValidators {
  @IsString()
  name: string;

  @IsInt()
  age: number;

  @IsString()
  breed: string;
}

//  PipeTransform<T, R> here T-> input value, R->return type of tranform() method
@Injectable()
export class ClassValidatorPipe implements PipeTransform<any> {
  async tranform(val: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return val;
    }
    // Class transformer func plainToInstance
    const obj = plainToInstance(metatype, val);
    const err = await validate(obj);
    if (err.length > 0) {
      throw new BadRequestException('Validation failed');
    }
    return val;
  }
  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}
// binding the classValidatorPipe
@Controller()
export class ValidatorPipeBind {
  constructor(private readonly anyService: AnyService) {}
  @Post()
  // bind the pipe instance to the route handler's @Body(), param-scope
  create(@Body(new ClassValidatorPipe()) body: ClassValidators) {
    this.anyService.create(body);
  }
}

// custom pipes, PipeTransform<T, R> here T-> input value, R->return type of tranform() method
// @Injectable()
// export class ValidationPipe implements PipeTransform {
//   transform(value: any, metadata: ArgumentMetadata) {
//     return value;
//   }
// }
