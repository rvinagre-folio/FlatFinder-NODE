import { prisma } from '../config/prisma';
import { Prisma, User } from '@prisma/client';
import { IUserRepository } from './interfaces/IUserRepository';
import { PaginatedResult } from '../services/interfaces/IFlatService';
import { UserSummary } from '../services/interfaces/IUserService';

export class UserRepository implements IUserRepository {

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return await prisma.user.create({ data });
  }

  // Auth: Login (Apenas ativos)
  async findByEmail(email: string): Promise<User | null> {
    return await prisma.user.findFirst({
      where: { email, deletedAt: null }
    });
  }

  // Auth: Registo (Verifica duplicados mesmo se apagados)
  async findByEmailUnsafe(email: string): Promise<User | null> {
    return await prisma.user.findUnique({
      where: { email }
    });
  }

  // Auth & Interno: Precisa do objeto completo (User)
  async findById(id: string): Promise<User | null> {
    return await prisma.user.findFirst({
      where: { id, deletedAt: null }
    });
  }

  async findUserProfile(id: string): Promise<UserSummary | null> {
    const user = await prisma.user.findFirst({
      where: { id, deletedAt: null },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        birthDate: true, 
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { myFlats: { where: { deletedAt: null } } },
        },
      }
    });

    if (!user) return null;

    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      birthDate: user.birthDate,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      flatCount: user._count.myFlats 
    };
  }

  async findAll(page: number, limit: number): Promise<PaginatedResult<UserSummary>> {
    const skip = (page - 1) * limit;
    const where = { deletedAt: null };

    const [total, users] = await prisma.$transaction([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        take: limit,
        skip: skip,
        orderBy: { firstName: 'asc' },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          role: true,
          birthDate: true,
          createdAt: true,
          updatedAt: true,
          _count: {
            select: { myFlats: { where: { deletedAt: null } } }
          }
        }
      })
    ]);

    const data = users.map(u => ({
      id: u.id,
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      role: u.role,
      birthDate: u.birthDate,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      flatCount: u._count.myFlats
    }));

    return {
      data, 
      meta: {
        total,
        page,
        limit,
        lastPage: Math.ceil(total / limit),
      },
    }
  }

  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return await prisma.user.update({
      where: { id },
      data: { ...data, updatedAt: new Date() }
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() }
    });
  }

  async restore(id: string): Promise<User> {
    return await prisma.user.update({
      where: { id },
      data: { deletedAt: null }
    });
  }
}