//filytro automático por el que pasan las solictudes http de angular para llegar al servidor de la api 
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

    if (!req.url.startsWith(environment.apiUrl)) {  //filtra la url de la api
        return next(req);
    }
    const authService = inject(AuthService);


    return from(authService.obtenerToken()).pipe( //solicitud del token actualizado
        switchMap((token) => {
        if (!token) {
            return next(req);
        }

        const authReq = req.clone({ //clona y firma petición
            setHeaders: {
            Authorization: `Bearer ${token}`,
            },
        })
            
            return next(authReq); //envía a nestjs la petición firmada para que firebaseguardauth en la api la deje pasar
            
        }),
    );
};
