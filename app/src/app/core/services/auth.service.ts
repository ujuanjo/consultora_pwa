//puente entre la api y, la sesión de firebase y las pantallas de angular https://v19.angular.dev/guide/http/setup

import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Auth, User, createUserWithEmailAndPassword, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut} from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Usuario } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private http = inject(HttpClient); //inyectamos cliente http de angular para hacer peticiones a la api
    private router = inject(Router); //inyectamos enrutador de angular
    private auth: Auth; //propiedad para guardar ibstancia activa de de fb auth

    //variables
    firebaseUser = signal<User | null>(null); //creamos signal reactivo guardando datos básicos de cuenta de firebase como el token, el uuid y el correo
    perfilUsuario = signal<Usuario | null>(null); //se crea otro signal que trae los datos de postgresql del usuario
    cargando = signal<boolean>(true); //bool que comprueba si hay sesión abierta al cargar página

    constructor() {
        const app = initializeApp(environment.firebase); //conecta e inicializa en angular con el proyecto de firebase en la nube
        this.auth = getAuth(app); //obtener la instancia del servicio de auth d efirebase

        onAuthStateChanged(this.auth, async (user) => {
        //oyente que revisa si hay sesión iniciada de antes
        this.firebaseUser.set(user);
        if (user) {
            await this.cargarPerfilBackend();
        } else {
            this.perfilUsuario.set(null);
        }
        this.cargando.set(false);
        });
    }


    //ENVIAR CREDENCIALES A FIREBASE(SIGNWITHEMAILANDPASSWORD), si son válidad se ejecuta función cargarPerfilBackend() que  trae datos user desde pg
    async loginConEmail(email: string, password: string): Promise<void> {
        
        await signInWithEmailAndPassword(this.auth, email, password);
        
        await this.cargarPerfilBackend();
        
        this.redirigirSegunRol();
    }


    //registrarse con email
    async registrarConEmail(email: string, password: string, nombre_usuario: string, apellido_usuario: string): Promise<void> {
        
        await createUserWithEmailAndPassword(this.auth, email, password);
        
        await this.cargarPerfilBackend({ nombre_usuario, apellido_usuario });
        
        this.redirigirSegunRol();
    }

    // para ver si usuario está activo, si existe se solicita jwt token actualizado para enviarlo a la api
    async obtenerToken(): Promise<string | null> {
        
        const user = this.auth.currentUser;
        
        return user ? await user.getIdToken() : null;
    }

    // hacer peticion http get usuario a la api
    async cargarPerfilBackend(datosRegistro?: {nombre_usuario?: string; apellido_usuario?: string;}): Promise<Usuario | null> {
        
        try {
        const perfil = await firstValueFrom(
            this.http.post<Usuario>(
            `${environment.apiUrl}/usuarios/sync`,
            datosRegistro ?? {},
            ),
        );
        this.perfilUsuario.set(perfil);
        localStorage.setItem('perfil_offline', JSON.stringify(perfil));
        return perfil;
        } catch {
            const cache = localStorage.getItem('perfil_offline');
        if (cache) {
            const perfilCache = JSON.parse(cache) as Usuario;
            this.perfilUsuario.set(perfilCache);
            return perfilCache;
        }
        return null;
        }
    }


    
    //redirección según  rol usando rutas exclusivas de angular, que no están en la api
    redirigirSegunRol(): void {

        const rol = this.perfilUsuario()?.rol?.nombre_rol;

        if (rol === 'Administrador') {
            this.router.navigate(['/admin']);
        }
        else if (rol === 'Consultor') {
            this.router.navigate(['/proyectos']);
        }
        else if (rol === 'Revisor') { 
            this.router.navigate(['/usuarios'])
        }
        else {
            this.router.navigate(['/espera-aprobacion']);
        }
    }

    async cerrarSesion(): Promise<void> {
    
        await signOut(this.auth);
        
        localStorage.removeItem('perfil_offline');
        
        this.perfilUsuario.set(null);
        
        this.router.navigate(['/login']);
    }
}
