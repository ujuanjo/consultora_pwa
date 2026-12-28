//https://angular.dev/guide/routing/route-guards https://angular.dev/ecosystem/rxjs-interop

import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {

    const authService = inject(AuthService);//obtiene servicio autenticacion si hay sesión activa
    const router = inject(Router); //redirige el enrutador en caso que no haya sesión activa

    return toObservable(authService.cargando).pipe(
      //convierte signal cargando de auth.service en un flujo rxjs al recargar pagina fb tarda unos milisegs en comporbar si se está logueado, evitando que guard expulse
        filter((cargando) => !cargando),
        take(1), //
        map(() => {
            if (authService.firebaseUser()) {
            return true;
            }
            return router.createUrlTree(['/login']);
        }),
        );
};
