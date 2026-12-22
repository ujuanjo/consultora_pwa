import { Global, Module } from '@nestjs/common';
import { FirebaseAdminProvider } from './firebase-admin.provider';
import { FirebaseAuthGuard } from './firebase-auth.guard';
import { RolesGuard } from './roles.guard';
import { UsuariosModule } from '../usuarios/usuarios.module';

@Global()
@Module({
    imports: [UsuariosModule],
    providers: [FirebaseAdminProvider, FirebaseAuthGuard, RolesGuard],
    exports: [FirebaseAdminProvider, FirebaseAuthGuard, RolesGuard, UsuariosModule],
})
export class AuthModule {}
