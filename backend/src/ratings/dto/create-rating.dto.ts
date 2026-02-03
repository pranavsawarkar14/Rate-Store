import { IsNumber, Min, Max } from 'class-validator';

export class CreateRatingDto {
  @IsNumber()
  @Min(1, { message: 'Rating must be at least 1' })
  @Max(5, { message: 'Rating must not exceed 5' })
  rating: number;

  @IsNumber()
  storeId: number;
}