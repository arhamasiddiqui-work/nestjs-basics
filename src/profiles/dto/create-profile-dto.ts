import { IsString, MinLength } from 'class-validator';

export class CreateProfileDto {
  @IsString()
   @MinLength(3)
  name: string;
  description: string;
}
