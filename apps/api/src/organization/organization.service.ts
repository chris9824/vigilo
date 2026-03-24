import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { Organization } from "@prisma/client";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import type { CreateOrganizationDto } from "./dto/create-organization.dto";
import type { UpdateOrganizationDto } from "./dto/update-organization.dto";

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    dto: CreateOrganizationDto,
  ): Promise<Organization> {
    const existing = await this.prisma.organization.findUnique({
      where: { ownerId: userId },
    });
    if (existing) {
      throw new ConflictException(
        "Une organisation existe déjà pour ce compte.",
      );
    }

    return this.prisma.organization.create({
      data: {
        name: dto.name.trim(),
        sector: dto.sector?.trim() || null,
        size: dto.size ?? null,
        country: dto.country?.trim() || null,
        province: dto.province?.trim() || null,
        ownerId: userId,
      },
    });
  }

  async findMine(userId: string): Promise<Organization> {
    const org = await this.prisma.organization.findUnique({
      where: { ownerId: userId },
    });
    if (!org) {
      throw new NotFoundException("Aucune organisation pour ce compte.");
    }
    return org;
  }

  async update(
    userId: string,
    dto: UpdateOrganizationDto,
  ): Promise<Organization> {
    const org = await this.prisma.organization.findUnique({
      where: { ownerId: userId },
    });
    if (!org) {
      throw new NotFoundException("Aucune organisation pour ce compte.");
    }

    const data: Prisma.OrganizationUpdateInput = {};
    if (dto.name !== undefined) data.name = dto.name.trim();
    if (dto.sector !== undefined) data.sector = dto.sector?.trim() || null;
    if (dto.size !== undefined) data.size = dto.size ?? null;
    if (dto.country !== undefined) data.country = dto.country?.trim() || null;
    if (dto.province !== undefined) data.province = dto.province?.trim() || null;

    if (Object.keys(data).length === 0) {
      throw new BadRequestException("Aucun champ valide à mettre à jour.");
    }

    return this.prisma.organization.update({
      where: { id: org.id },
      data,
    });
  }
}
