/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateClientDto } from './dto/create-client.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { PrismaService } from '../database/prisma.service';
import { Cliente, Prisma } from '@prisma/client';
import * as XLSX from 'xlsx';
import { ImportResult, UploadedExcelFile, XLSXDateCode } from '../types';

interface ClienteExcelRow {
  USUARIO: string;
  DNI: string;
  NOMBRE?: string;
  APELLIDOS?: string;
  NACIMIENTO?: string | Date;
  Lugar?: string;
}

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  private validateEmailFormat(email?: string) {
    if (!email) return;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!re.test(email)) throw new BadRequestException('Invalid email format');
  }

  async create(createClientDto: CreateClientDto) {
    try {
      this.validateEmailFormat(createClientDto.email);

      const exists = await this.prisma.cliente.findUnique({
        where: { email: createClientDto.email },
      });

      if (exists) throw new ConflictException('Email already in use');

      const client = await this.prisma.cliente.create({
        data: { ...createClientDto } as Prisma.ClienteCreateInput,
      });
      return client;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        // Unique constraint failed
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Unique constraint failed: a client with that value already exists',
          );
        }
      }
      if (
        error instanceof BadRequestException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException('Unable to create client');
    }
  }

  async findAll() {
    try {
      return await this.prisma.cliente.findMany();
    } catch {
      throw new InternalServerErrorException('Unable to fetch clients');
    }
  }

  async findOne(id: number) {
    const client = await this.prisma.cliente.findUnique({ where: { id } });
    if (!client) throw new NotFoundException(`Client with id ${id} not found`);
    return client;
  }

  async update(id: number, updateClientDto: UpdateClientDto) {
    try {
      this.validateEmailFormat(updateClientDto.email);

      // Ensure exists
      const existing = await this.prisma.cliente.findUnique({ where: { id } });
      if (!existing)
        throw new NotFoundException(`Client with id ${id} not found`);

      const updated = await this.prisma.cliente.update({
        where: { id },
        data: { ...updateClientDto } as Prisma.ClienteUpdateInput,
      });
      return updated;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') {
          throw new ConflictException(
            'Unique constraint failed: value already in use',
          );
        }
      }
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      )
        throw error;
      throw new InternalServerErrorException('Unable to update client');
    }
  }

  async remove(id: number) {
    try {
      // Ensure exists (gives clearer 404)
      const existing = await this.prisma.cliente.findUnique({ where: { id } });
      if (!existing)
        throw new NotFoundException(`Client with id ${id} not found`);

      await this.prisma.cliente.update({
        where: { id },
        data: { active: false },
      });
      return { success: true };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Unable to remove client');
    }
  }

  async importClientsFromExcel(file: UploadedExcelFile): Promise<ImportResult> {
    try {
      if (!file || file.size === 0) {
        throw new BadRequestException('No file uploaded or file is empty');
      }
      const workbook = XLSX.read(file.buffer, {
        type: 'buffer',
      });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      // Omitir la fila de encabezado (fila 1)
      const data: ClienteExcelRow[] = XLSX.utils.sheet_to_json<ClienteExcelRow>(
        sheet,
        {
          defval: '',
        },
      );

      const created: Cliente[] = [];
      const skipped: { username: string; dni: string }[] = [];

      for (const row of data) {
        const username = (row.USUARIO ?? '').toString().trim();
        const dni = (row.DNI ?? '').toString().trim();

        if (!username || !dni) {
          skipped.push({ username, dni });
          continue;
        }

        const exists = await this.prisma.cliente.findFirst({
          where: {
            OR: [{ username }, { dni }],
          },
        });

        if (exists) {
          skipped.push({ username, dni });
          continue;
        }

        const fechaNacimiento = this.parseExcelDate(row.NACIMIENTO);

        const newCliente = await this.prisma.cliente.create({
          data: {
            username,
            dni,
            name: (row.NOMBRE ?? '').toString().trim(),
            lastName: (row.APELLIDOS ?? '').toString().trim(),
            // Use null when no date is provided to avoid type/db errors
            fechaNacimiento: fechaNacimiento ?? '',
            lugarNacimiento: (row.Lugar ?? '').toString().trim(),
          },
        });

        created.push(newCliente);
      }

      return {
        total: data.length,
        creados: created.length,
        duplicados: skipped.length,
        skipped,
      };
    } catch (error) {
      console.log(error);
      throw new InternalServerErrorException(
        'Error importing clients from Excel',
      );
    }
  }

  private parseExcelDate(value?: string | number | Date): Date | null {
    if (value === undefined || value === null) return null;
    if (value instanceof Date) return value;

    if (typeof value === 'number') {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
      const raw = XLSX.SSF.parse_date_code(value);
      if (!raw || typeof raw !== 'object') return null;

      const d = raw as XLSXDateCode;
      return new Date(d.y, d.m - 1, d.d);
    }

    if (typeof value === 'string') {
      const parts = value.split(/[/.-]/).map(Number);
      if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
        // Asumimos formato D/M/YYYY o M/D/YYYY
        const [a, b, c] = parts;
        const year = c > 31 ? c : a; // pequeña lógica de validación
        const month = c > 31 ? b : b - 1;
        const day = c > 31 ? a : c;
        return new Date(year, month, day);
      }

      const parsed = Date.parse(value);
      return Number.isNaN(parsed) ? null : new Date(parsed);
    }

    return null;
  }
}
