import {CanActivate,ExecutionContext, ForbiddenException, Injectable,} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<string[]>(
        ROLES_KEY,
        [context.getHandler(), context.getClass()],
        );

        if (!requiredRoles) {
        return true;
        }

        const { user } = context.switchToHttp().getRequest();

        if (!user?.rol) {
        throw new ForbiddenException('Usuario no registrado o sin rol asignado');
        }

        const hasRole = requiredRoles.includes(user.rol.nombre_rol);
        if (!hasRole) {
        throw new ForbiddenException(
            `Acceso denegado. Tu rol actual (${user.rol.nombre_rol}) no tiene permisos.`,
        );
        }

        return true;
    }
}
