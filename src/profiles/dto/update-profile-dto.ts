import { IsString, MinLength } from 'class-validator';
export class UpdateProfileData {
  @IsString()
  @MinLength(3)
  name: string;
  @IsString()
  description: string;
}
