// using this in controller file
export class CreateCatDto {
  name: string;
  age: number;
  breed: string;
}

export class ListAllEntities {
  limit: number;
  offset: number;
}
