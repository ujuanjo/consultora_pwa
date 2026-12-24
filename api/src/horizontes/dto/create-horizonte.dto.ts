import { IsInt, IsNotEmpty, IsUUID, MaxLength, Min, IsString, IsOptional } from "class-validator";


export class CreateHorizonteDto { 

    @IsUUID('4', { message: "id_horizonte debe ser uuid v4 válido" })
    @IsNotEmpty({ message: "id_horizonte es obligatorio" })
    id_horizonte: string;

    @IsInt({ message: "numero_horizonte debe ser un número entero" })
    @Min(1, { message: "numero_horizonte debe ser  igual o mayor que 1" })
    @IsNotEmpty({ message: "numero_horizonte es obligatorio" })
    numero_horizonte: number;

    @IsInt({ message: "profundidad_desde debe ser un un número entero" })
    @Min(0, { message: "profundidad_desde no puede ser un número negativo" })
    @IsNotEmpty({ message: "profundidad_desde es obligatoria" })
    profundidad_desde: number;

    @IsInt({ message: "profundidad_hasta debe ser un número entero" })
    @Min(1, { message: "profundidad_hasta debe ser mayor a 0" })
    @IsNotEmpty({ message: "profundidad_hasta es obligatoria" })
    profundidad_hasta: number;
    
    // Como estos campos se van a recibir como valores string de dropdowns no es necesario añadir mensaje particular
    @IsString()
    @IsOptional()
    @MaxLength(50)
    color?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    limites_claridad?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    limites_forma?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    poros_tipo?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    poros_abundancia?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    raices_cantidad?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    raices_tamanio?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    estructura_tipo?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    estructura_clase?: string;    
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    estructura_grado?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    consis_seco?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    consis_humedo?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    consis_mojado_plast?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    consis_mojado_adhe?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    textura?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    moteados_presencia?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    moteados_cantidad?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    moteados_tamanio?: string;
    
    @IsString()
    @IsOptional()
    @MaxLength(50)
    moteados_color?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    concreciones_presencia?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    concreciones_cantidad?: string;

    @IsString()
    @IsOptional()
    @MaxLength(50)
    concreciones_tamanio?: string;

    @IsString()
    @IsOptional()
    @MaxLength(500)
    observaciones?: string;

    @IsUUID(4, { message: " id_calicata debe ser un uuid v4 válido" })
    @IsNotEmpty({ message: "id_calicata es obligatorio" })
    id_calicata: string;




}
