import { Routes } from '@angular/router';
import { Calicata } from './core/models/index';
import { CalicatasComponent } from './features/calicatas/calicatas.component';

export const routes: Routes = [

    { path: '', redirectTo: 'login', pathMatch: 'full' },
    
    {
        path: 'login', loadComponent: () =>
            import('./features/login/login.component').then((m) => m.LoginComponent)
    },

    {
        path: 'admin', loadComponent: () =>
            import('./features/admin/admin.component').then((m) => m.AdminComponent)
    },

    {
        path: 'espera-aprobacion', loadComponent: () =>
            import('./features/espera-aprobacion/espera-aprobacion.component').then((m) => m.EsperaAprobacionComponent)
    },

    {
        path: 'usuarios-revisor', loadComponent:  () =>
            import('./features/usuarios-revisor/usuarios-revisor.component').then((m) => m.UsuariosRevisorComponent)
    },

    {
        path: 'proyectos', loadComponent: () =>
            import('./features/proyectos/proyectos.component').then((m) => m.ProyectosComponent )
    },

    {
        path: 'predios', loadComponent: () =>
            import('./features/predios/predios.component').then((m) => m.PrediosComponent)
    },

    {
        path: 'calicatas', loadComponent: () =>
            import('./features/calicatas/calicatas.component').then((m) => m.CalicatasComponent)
    },

    {
        path: 'calicata-detalles', loadComponent: () =>
            import('./features/calicata-detalle/calicata-detalle.component').then((m) => m.CalicataDetalleComponent)
    },

];
