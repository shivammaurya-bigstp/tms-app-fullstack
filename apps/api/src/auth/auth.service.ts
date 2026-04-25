import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '@prisma/client';
import type { AuthResponse } from '@tms/shared';
import { PrismaService } from '../prisma/prisma.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

const BCRYPT_COST = 10;

export interface JwtPayload {
  sub: string;
  firmId: string | null;
  role: Role;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async signup(dto: SignupDto): Promise<AuthResponse> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('email already registered');

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_COST);

    const { firm, user } = await this.prisma.$transaction(async (tx) => {
      const firm = await tx.firm.create({ data: { name: dto.firmName } });
      const user = await tx.user.create({
        data: {
          email: dto.email,
          passwordHash,
          role: Role.TRANSPORT_OWNER,
          firmId: firm.id,
        },
      });
      return { firm, user };
    });

    return this.toAuthResponse(user, firm);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
      include: { firm: true },
    });
    if (!user) throw new UnauthorizedException('invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('invalid credentials');

    return this.toAuthResponse(user, user.firm);
  }

  private toAuthResponse(
    user: { id: string; email: string; role: Role; firmId: string | null },
    firm: { id: string; name: string } | null,
  ): AuthResponse {
    const payload: JwtPayload = { sub: user.id, firmId: user.firmId, role: user.role };
    const token = this.jwt.sign(payload);
    return {
      token,
      user: { id: user.id, email: user.email, role: user.role, firmId: user.firmId },
      firm: firm ? { id: firm.id, name: firm.name } : null,
    };
  }
}
