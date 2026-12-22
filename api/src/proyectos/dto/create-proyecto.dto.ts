import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength } from "class-validator";


export class CreateProyectoDto {

    @IsUUID('4', { message: "id_proyecto debe ser un UUID v4 válido" })
    @IsNotEmpty({ message: "id_proyecto es obligatorio" })
    id_proyecto: string;

    @IsString({ message: "nombre_proyecto debe ser texto" })
    @IsNotEmpty({ message: "nombre_proyecto es obligatorio" })
    @MaxLength(120, { message: "el n° máximo de caracteres de nombre_proyecto es 120" })
    nombre_proyecto: string;

    @IsString({ message: "ubicacion debe ser texto" })
    @IsNotEmpty({ message: "ubicacion es obligatorio" })
    @MaxLength(150, { message: "el n° máximo de caracteres de ubicación es 150" })
    ubicacion: string;

    
    @IsString({ message: "descripcion_proyecto debe ser texto" })
    @IsOptional({ message: "descripcion_proyecto es opcional" })
    @MaxLength(500, { message: "el n° máximo de caracteres de descripcion_proyecto es 500" })
    descripcion_proyecto: string;

    @IsDateString({}, { message: "fecha_inicio_proyecto  debe tener formato YYYY-MM-DD" })
    @IsNotEmpty({ message: " fecha_inicio_proyecto es obligatoria" })
    fecha_inicio_proyecto: string;

    @IsDateString({}, { message: "fecha_finalizacion_estimada debe tener formarto YYYY-MM-DD" })
    @IsNotEmpty({ message: "fecha_finalizacion_estimada es obigatoria" })
    fecha_finalizacion_estimada: string;

}
