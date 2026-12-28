import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NombreRol } from '../models';

export const roleGuard = (rolesPermitidos: NombreRol[]): CanActivateFn => {
    
    return () => {
        const authService = inject(AuthService);
        const router = inject(Router);

        return toObservable(authService.cargando).pipe(
        filter((cargando) => !cargando),
        take(1),
        map(() => {
            const rolActual = authService.perfilUsuario()?.rol?.nombre_rol;

            if (rolActual && rolesPermitidos.includes(rolActual)) {
            return true;
            }

            if (rolActual === 'Administrador') {
                return router.createUrlTree(['/admin']);
            }
            if (rolActual === 'Consultor') {
                return router.createUrlTree(['/proyectos']);
            }
            if (rolActual === 'Revisor') {
                return router.createUrlTree(['/usuarios'])
            }
                return router.createUrlTree(['/espera-aprobacion']);
        }),
        );
    };
};
