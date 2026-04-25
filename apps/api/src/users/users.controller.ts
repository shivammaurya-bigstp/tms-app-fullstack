import { Controller, Get, NotFoundException, UseGuards } from '@nestjs/common';
import type { MeResponse } from '@tms/shared';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TenantContext } from '../auth/tenant-context.service';
import { PrismaService } from '../prisma/prisma.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantContext,
  ) {}

  @Get('me')
  async me(): Promise<MeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: this.tenant.userId },
      include: { firm: true },
    });
    if (!user) throw new NotFoundException('user not found');
    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firmId: user.firmId,
      },
      firm: user.firm ? { id: user.firm.id, name: user.firm.name } : null,
    };
  }
}
