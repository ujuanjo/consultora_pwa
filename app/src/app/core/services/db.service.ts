//este servicio administrará el almacenamiento local offline mediante dexie.js https://dexie.org/docs/Typescript, https://dexie.org/docs/Version/Version.stores()

import { Injectable } from '@angular/core';
import Dexie, { Table } from 'dexie';
import { Calicata, Catalogo, Fotografia, Horizonte, Muestra, Predio, Proyecto,} from '../models';

// tabla auxiliar que permitirá la eliminación offline
export interface EliminacionPendiente {
    id?: number;
    endpoint:
        | 'proyectos'
        | 'predios'
        | 'calicatas'
        | 'horizontes'
        | 'muestras'
        | 'fotografias';
    id_registro: string;
}

@Injectable({ providedIn: 'root' })
export class DbService extends Dexie {

    proyectos!: Table<Proyecto, string>;
    predios!: Table<Predio, string>;
    calicatas!: Table<Calicata, string>;
    horizontes!: Table<Horizonte, string>;
    muestras!: Table<Muestra, string>;
    fotografias!: Table<Fotografia, string>;
    catalogos!: Table<Catalogo, number>;
    eliminaciones_pendientes!: Table<EliminacionPendiente, number>;

    constructor() {
        super('ConsultoraSuelosDB');
        // solo vamos a definir claves primario, foráneas y filtros
        this.version(2).stores({
        proyectos: 'id_proyecto, id_usuario, sincronizado',
        predios: 'id_predio, id_proyecto, sincronizado',
        calicatas:'id_calicata, id_predio, numero_calicata, sincronizado, editado_offline',
        horizontes:'id_horizonte, id_calicata, numero_horizonte, sincronizado, editado_offline',
        muestras: 'id_muestra, id_calicata, sincronizado',
        fotografias: 'id_foto, id_calicata, numero_foto, sincronizado',
        catalogos: 'id_catalogo, criterio, orden',
        eliminaciones_pendientes: '++id, endpoint, id_registro',
        });
    }

    async limpiarTodo(): Promise<void> {
        await Promise.all([
            this.proyectos.clear(),
            this.predios.clear(),
            this.calicatas.clear(),
            this.horizontes.clear(),
            this.muestras.clear(),
            this.fotografias.clear(),
            this.eliminaciones_pendientes.clear(),
        ]);
    }
}
