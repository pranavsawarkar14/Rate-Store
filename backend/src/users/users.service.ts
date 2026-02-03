import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { User, UserRole } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email }
    });
    
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const user = this.usersRepository.create(createUserDto);
    return this.usersRepository.save(user);
  }

  async findAll(filters?: any): Promise<User[]> {
    const where: any = {};
    
    if (filters?.name) {
      where.name = Like(`%${filters.name}%`);
    }
    if (filters?.email) {
      where.email = Like(`%${filters.email}%`);
    }
    if (filters?.address) {
      where.address = Like(`%${filters.address}%`);
    }
    if (filters?.role) {
      where.role = filters.role;
    }

    return this.usersRepository.find({
      where,
      select: ['id', 'name', 'email', 'address', 'role', 'createdAt'],
      order: { [filters?.sortBy || 'name']: filters?.sortOrder || 'ASC' }
    });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      select: ['id', 'name', 'email', 'address', 'role', 'createdAt']
    });
    
    if (!user) {
      throw new NotFoundException('User not found');
    }
    
    return user;
  }

  async findByEmail(email: string): Promise<User> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async updatePassword(id: number, updatePasswordDto: UpdatePasswordDto): Promise<void> {
    const hashedPassword = await bcrypt.hash(updatePasswordDto.newPassword, 10);
    await this.usersRepository.update(id, { password: hashedPassword });
  }

  async getStats() {
    const totalUsers = await this.usersRepository.count();
    return { totalUsers };
  }
}