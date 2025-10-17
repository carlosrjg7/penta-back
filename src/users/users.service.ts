import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PrismaService } from '../database/prisma.service';
import { Prisma, User } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    try {
      const existing = await this.prisma.user.findFirst({
        where: {
          OR: [
            { email: createUserDto.email },
            { username: createUserDto.username },
          ],
        },
      });

      if (existing) {
        throw new BadRequestException('El usuario o DNI ya existe');
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(createUserDto.password, salt);

      const newUser = await this.prisma.user.create({
        data: {
          ...createUserDto,
          password: hashedPassword,
        },
      });

      const { password: _, ...userWithoutPassword } = newUser;

      return userWithoutPassword;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Campo único duplicado');
        }
      }
      throw error;
    }
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    try {
      return await this.prisma.user.findMany({
        select: {
          id: true,
          username: true,
          dni: true,
          email: true,
          name: true,
          lastName: true,
          role: true,
          active: true,
          createdAt: true,
          updatedAt: true,
          tiendaId: true,
        },
        where: { active: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Campo único duplicado');
        }
      }
      throw error;
    }
  }

  async findByUsername(username: string): Promise<User | null> {
    try {
      return await this.prisma.user.findUnique({
        where: { username },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('error prisma');
        }
      }
      throw error;
    }
  }

  async findOne(id: string): Promise<Omit<User, 'password'> | null> {
    try {
      return await this.prisma.user.findUnique({
        select: {
          id: true,
          username: true,
          dni: true,
          email: true,
          name: true,
          lastName: true,
          role: true,
          active: true,
          createdAt: true,
          updatedAt: true,
          tiendaId: true,
        },
        where: { id },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Campo único duplicado');
        }
      }
      throw error;
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    try {
      const existingUser = await this.prisma.user.findUnique({
        where: { id },
      });
      if (!existingUser) {
        throw new NotFoundException('Usuario no encontrado');
      }

      const dataToUpdate: Prisma.UserUpdateInput = { ...updateUserDto };

      if (updateUserDto.password) {
        const salt = await bcrypt.genSalt(10);
        dataToUpdate.password = await bcrypt.hash(updateUserDto.password, salt);
      }

      const updatedUser = await this.prisma.user.update({
        where: { id },
        data: dataToUpdate,
      });

      if (!updatedUser) {
        throw new NotFoundException('Usuario no encontrado');
      }

      const { password: _, ...userWithoutPassword } = updatedUser;
      return userWithoutPassword as User;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Campo único duplicado');
        }
      }
      throw error;
    }
  }

  async remove(id: string): Promise<Omit<User, 'password'> | null> {
    try {
      const user = await this.findOne(id);
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }
      return await this.prisma.user.update({
        where: { id },
        data: { active: false },
        select: {
          id: true,
          username: true,
          dni: true,
          email: true,
          name: true,
          lastName: true,
          role: true,
          active: true,
          createdAt: true,
          updatedAt: true,
          tiendaId: true,
        },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException('Campo único duplicado');
        }
      }
      throw error;
    }
  }
}
