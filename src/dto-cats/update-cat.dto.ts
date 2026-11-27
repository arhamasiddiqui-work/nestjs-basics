export class UpdateCatDto {
  name: string;
  age: number;
  breed: string;
}

export class UpdatePartialCatDto {
  name?: string;
  age?: number;
  breed?: string;
}
