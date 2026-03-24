import { Body, Controller, Get, Patch, Post, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import type { Organization } from "@prisma/client";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import type { CurrentUserPayload } from "../common/types/current-user-payload";
import { CreateOrganizationDto } from "./dto/create-organization.dto";
import { UpdateOrganizationDto } from "./dto/update-organization.dto";
import { OrganizationService } from "./organization.service";

@Controller("organizations")
@UseGuards(AuthGuard("jwt"))
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
  create(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: CreateOrganizationDto,
  ): Promise<Organization> {
    return this.organizationService.create(user.userId, dto);
  }

  @Get("me")
  findMine(@CurrentUser() user: CurrentUserPayload): Promise<Organization> {
    return this.organizationService.findMine(user.userId);
  }

  @Patch("me")
  update(
    @CurrentUser() user: CurrentUserPayload,
    @Body() dto: UpdateOrganizationDto,
  ): Promise<Organization> {
    return this.organizationService.update(user.userId, dto);
  }
}
