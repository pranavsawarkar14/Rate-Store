import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storesRepository: Repository<Store>,
  ) {}

  async create(createStoreDto: CreateStoreDto): Promise<Store> {
    const store = this.storesRepository.create(createStoreDto);
    return this.storesRepository.save(store);
  }

  async findAll(filters?: any): Promise<any[]> {
    const where: any = {};
    
    if (filters?.name) {
      where.name = Like(`%${filters.name}%`);
    }
    if (filters?.address) {
      where.address = Like(`%${filters.address}%`);
    }

    const stores = await this.storesRepository.find({
      where,
      relations: ['ratings'],
      order: { [filters?.sortBy || 'name']: filters?.sortOrder || 'ASC' }
    });

    return stores.map(store => ({
      ...store,
      averageRating: store.ratings.length > 0 
        ? store.ratings.reduce((sum, rating) => sum + rating.rating, 0) / store.ratings.length
        : 0,
      totalRatings: store.ratings.length
    }));
  }

  async findOne(id: number): Promise<Store> {
    const store = await this.storesRepository.findOne({
      where: { id },
      relations: ['ratings', 'ratings.user']
    });
    
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    
    return store;
  }

  async findByOwner(ownerId: number): Promise<Store> {
    return this.storesRepository.findOne({
      where: { ownerId },
      relations: ['ratings', 'ratings.user']
    });
  }

  async getStats() {
    const totalStores = await this.storesRepository.count();
    return { totalStores };
  }
}