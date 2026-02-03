import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './entities/rating.entity';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(
    @InjectRepository(Rating)
    private ratingsRepository: Repository<Rating>,
  ) {}

  async create(userId: number, createRatingDto: CreateRatingDto): Promise<Rating> {
    const existingRating = await this.ratingsRepository.findOne({
      where: { userId, storeId: createRatingDto.storeId }
    });

    if (existingRating) {
      // Update existing rating
      existingRating.rating = createRatingDto.rating;
      return this.ratingsRepository.save(existingRating);
    }

    const rating = this.ratingsRepository.create({
      ...createRatingDto,
      userId
    });
    
    return this.ratingsRepository.save(rating);
  }

  async findUserRatingForStore(userId: number, storeId: number): Promise<Rating | null> {
    return this.ratingsRepository.findOne({
      where: { userId, storeId }
    });
  }

  async getStats() {
    const totalRatings = await this.ratingsRepository.count();
    return { totalRatings };
  }
}