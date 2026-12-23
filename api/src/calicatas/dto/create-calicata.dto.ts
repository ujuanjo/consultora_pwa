import { IsInt, IsNotEmpty, IsUUID, Min, IsNumber, IsString, MaxLength, IsDateString, IsOptional } from "class-validator";

export class CreateCalicataDto {

    @IsUUID('4', { message: 'El id_calicata debe ser un UUID v4 válido' })
    @IsNotEmpty({ message: 'el id_calicata es obligatorio' })
    id_calicata: string;

    @IsInt({ message: 'numero_calicata debe ser un número entero.' })
    @Min(1, { message: 'numero_calicata no puede ser menor a 1' })
    @IsNotEmpty({ message: 'numero_calicata es obligatorio' })
    numero_calicata: number;

    @IsNumber({ maxDecimalPlaces: 3 },{ message: 'coordenadas utm_este tienen a lo más 3 decimales' })
    @IsNotEmpty({ message: 'coordenadas utm_este son obligatorias' })
    utm_este: number;

    @IsNumber({ maxDecimalPlaces: 3 },{ message: 'coordenadas utm_norte tienen a lo más 3 decimales' })
    @IsNotEmpty({ message: 'coordenadas utm_norte son obligatorias' })
    utm_norte: number;

    @IsString({ message: "huso_geografico debe ser texto" })
    @IsNotEmpty({ message: "huso_geografico es obligatorio" })
    @MaxLength(10, {message: "huso_geografico no puede tener mas de 10 caracteres"})
    huso_geografico: string;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: "precision_gps debe tener a lo más 2 decimales" })
    @IsNotEmpty({ message: "precision_gps es obligatoria" })
    precision_gps: number;

    @IsDateString({}, { message: "fecha_hora debe tener formato válido" })
    @IsNotEmpty({ message: "fecha_hora es obligatoria" })
    fecha_hora: string;
    
    @IsString({ message: "datum sebe ser texto" })
    @IsNotEmpty({ message: "datum es obligatorio" })
    @MaxLength(50, { message: "datum no puede tener mas de 50 caracteres" })
    datum: string;

    @IsString({ message: "pendiente_tipo debe ser texto" })
    @IsOptional()
    @MaxLength(50, { message: "pendiente_tipo no puede tener mas de 50 caracteres" })
    pendiente_tipo?: string;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: "pendiente_valor debe ser numérico" })
    @IsOptional()
    pendiente_valor?: number;

    @IsString({ message: "cus debe ser texto" })
    @IsOptional()
    @MaxLength(10, { message: " cus no debe tener mas de 50 caracteres" })
    cus: string;

    @IsNumber({ maxDecimalPlaces: 2 }, { message: "profundidad_efectiva debe ser numérica" })
    @IsOptional()
    profundidad_efectiva?: number;

    @IsUUID(4, { message: "id_predio debe ser un UUID v4 válido" })
    @IsNotEmpty({ message: "id_predio es obligatorio" })
    id_predio: string;

}   
