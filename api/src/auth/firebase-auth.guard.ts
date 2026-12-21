import {CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException, } from '@nestjs/common';
import type { App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { UsuariosService } from '../usuarios/usuarios.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
    
    constructor(
        @Inject('FIREBASE_ADMIN') private readonly firebaseApp: App,
        private readonly usuariosService: UsuariosService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const authHeader = request.headers.authorization;

        if (!authHeader?.startsWith('Bearer ')) {
        throw new UnauthorizedException(
            'Token de autenticación no proporcionado',
        );
        }

        const token = authHeader.split(' ')[1];

        try {
        const decodedToken = await getAuth(this.firebaseApp).verifyIdToken(token);
        request.firebaseUser = decodedToken;

        const dbUser = await this.usuariosService.findOneById(decodedToken.uid);
        request.user = dbUser;

        return true;
        } catch {
        throw new UnauthorizedException('Token inválido o expirado');
        }
    }
}
