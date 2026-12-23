import { IsNotEmpty, IsUUID, MaxLength, IsString, IsDateString } from "class-validator";



export class CreatePredioDto {
    
    @IsUUID('4', { message: 'id_predio debe ser un UUID v4 válido' })
    @IsNotEmpty({ message: 'id_predio es obligatorio' })
    id_predio: string;

    @IsString({ message: 'nombre_predio debe ser texto' })
    @IsNotEmpty({ message: 'nombre_predio es obligatorio' })
    @MaxLength(150, {
        message: 'el n° máximo de caracteres de nombre_predio es 150',
    })
    nombre_predio: string;

    @IsDateString(
        {},
        { message: 'fecha_terreno del predio debe tener formato YYYY-MM-DD' },
    )
    @IsNotEmpty({ message: 'fecha_terreno es obligatorio' })
    fecha_terreno: string;

    @IsUUID('4', { message: 'id_proyecto debe ser un UUID v4 válido' })
    @IsNotEmpty({ message: 'id_proyecto es obligatorio' })
    id_proyecto: string;
}
