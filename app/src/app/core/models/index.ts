export type NombreRol = 'Administrador' | 'Consultor' | 'Revisor' | 'Pendiente';

export interface Rol {

    id_rol: number;
    nombre_rol: NombreRol;
    descripcion_rol: string;
}

export interface Usuario {

    id_usuario: string;
    nombre_usuario: string;
    apellido_usuario: string;
    email: string;
    id_rol: number;
    rol: Rol;
}

export interface Proyecto {

    id_proyecto: string;
    nombre_proyecto: string;
    ubicacion: string;
    descripcion_proyecto: string
    fecha_inicio_proyecto: string;
    fecha_finalizacion_estimada: string;
    id_usuario?: string;
    usuario?: Usuario;
    predios?: Predio[];
    sincronizado?: 0 | 1;
}

export interface Predio {

    id_predio: string;
    nombre_predio: string;
    fecha_terreno: string;
    id_proyecto: string;
    calicatas?: Calicata[];
    sincronizado?: 0 | 1;
}

export interface Calicata {

    id_calicata: string;
    numero_calicata: number;
    utm_este: number | string;
    utm_norte: number | string;
    huso_geografico: string;
    precision_gps: number | string;
    fecha_hora: string;
    datum: string;
    pendiente_tipo?: string | null;
    pendiente_valor?: number | string | null;
    cus?: string | null;
    profundidad_efectiva?: number | string | null;
    id_predio: string;
    horizontes?: Horizonte[];
    muestras?: Muestra[];
    fotografias?: Fotografia[];
    sincronizado?: 0 | 1;
    editado_offline?: 0 | 1;
}

export interface Horizonte {

    id_horizonte: string;
    numero_horizonte: number;
    profundidad_desde: number;
    profundidad_hasta: number;
    color?: string | null;
    limites_claridad?: string | null;
    limites_forma?: string | null;
    poros_tipo?: string | null;
    poros_abundancia?: string | null;
    raices_cantidad?: string | null;
    raices_tamanio?: string | null;
    estructura_tipo?: string | null;
    estructura_clase?: string | null;
    estructura_grado?: string | null;
    consis_seco?: string | null;
    consis_humedo?: string | null;
    consis_mojado_plast?: string | null;
    consis_mojado_adhe?: string | null;
    textura?: string | null;
    moteados_presencia?: string | null;
    moteados_cantidad?: string | null;
    moteados_tamanio?: string | null;
    moteados_color?: string | null;
    concreciones_presencia?: string | null;
    concreciones_cantidad?: string | null;
    concreciones_tamanio?: string | null;
    observaciones?: string | null;
    id_calicata: string;
    sincronizado?: 0 | 1;
    editado_offline?: 0 | 1;
}

export interface Muestra {

    id_muestra: string;
    tipo_muestra: string;
    etiqueta_lab: string;
    id_calicata: string;
    sincronizado?: 0 | 1;
}

export interface Fotografia {

    id_foto: string;
    numero_foto: number;
    url_foto?: string;
    descripcion_foto?: string | null;
    id_calicata: string;
    archivo_local?: Blob;
    sincronizado?: 0 | 1;
}

export interface Catalogo {
    
    id_catalogo: number;
    criterio: string;
    valor: string;
    orden: number;
}
