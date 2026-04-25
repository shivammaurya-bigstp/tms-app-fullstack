import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import type { Role } from '@prisma/client';
import type { AuthenticatedUser } from './jwt.strategy';

@Injectable({ scope: Scope.REQUEST })
export class TenantContext {
  private user: AuthenticatedUser | null = null;

  set(user: AuthenticatedUser): void {
    this.user = user;
  }

  get userId(): string {
    return this.requireUser().userId;
  }

  get firmId(): string {
    const firmId = this.requireUser().firmId;
    if (!firmId) {
      throw new UnauthorizedException('user has no firm context');
    }
    return firmId;
  }

  get role(): Role {
    return this.requireUser().role;
  }

  private requireUser(): AuthenticatedUser {
    if (!this.user) {
      throw new UnauthorizedException('tenant context not initialised');
    }
    return this.user;
  }
}
