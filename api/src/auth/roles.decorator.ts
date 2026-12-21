// en los archivos roles.decorator.ts y roles.guard.ts se siguen las pautas de NestJS 
// para el control de acceso basado en roles

import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
