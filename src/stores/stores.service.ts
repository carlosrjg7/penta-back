import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
} from '@nestjs/common';

import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { PrismaService } from '../database/prisma.service';
import { Prisma, Tienda } from '@prisma/client';

@Injectable()
export class StoresService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createStoreDto: CreateStoreDto): Promise<Tienda> {
    try {
      const store = await this.prisma.tienda.create({
        data: { ...createStoreDto },
      });
      return store;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Unique constraint failed
        if (error.code === 'P2002') {
          throw new BadRequestException(
            'A store with the same unique value already exists.',
          );
        }
      }
      throw new InternalServerErrorException('Unable to create store.');
    }
  }

  async findAll(): Promise<Tienda[]> {
    try {
      return await this.prisma.tienda.findMany();
    } catch {
      throw new InternalServerErrorException('Unable to fetch stores.');
    }
  }

  async findOne(id: number): Promise<Tienda> {
    const store = await this.prisma.tienda.findUnique({ where: { id } });
    if (!store) throw new NotFoundException(`Store with id ${id} not found.`);
    return store;
  }

  async update(id: number, updateStoreDto: UpdateStoreDto): Promise<Tienda> {
    try {
      return await this.prisma.tienda.update({
        where: { id },
        data: updateStoreDto,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Record to update does not exist
        if (error.code === 'P2025') {
          throw new NotFoundException(`Store with id ${id} not found.`);
        }
        // Unique constraint violation on update
        if (error.code === 'P2002') {
          throw new BadRequestException(
            'Update would violate unique constraint.',
          );
        }
      }
      throw new InternalServerErrorException('Unable to update store.');
    }
  }

  async remove(id: number): Promise<{ message: string; store?: Tienda }> {
    try {
      const store = await this.prisma.tienda.findUnique({ where: { id } });
      if (!store) {
        throw new NotFoundException(`Store with id ${id} not found.`);
      }
      if (store.active === false) {
        return { message: 'Store already inactive.' };
      }
      const updated = await this.prisma.tienda.update({
        where: { id },
        data: { active: false },
      });
      return { message: 'Store removed successfully.', store: updated };
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Store with id ${id} not found.`);
      }
      throw new InternalServerErrorException('Unable to remove store.');
    }
  }
}
