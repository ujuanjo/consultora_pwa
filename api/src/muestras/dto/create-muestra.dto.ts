import { IsNotEmpty, IsString, IsUUID, MaxLength } from "class-validator";

export class CreateMuestraDto {

    @IsUUID(4, { message: 'id_muestra debe ser uuuid v4 válido' })
    @IsNotEmpty({ message: 'id_muestra es obligatorio' })
    id_muestra: string;

    @IsString( { message: "tipo_muestra es texto" })
    @IsNotEmpty( { message: "tipo_muestra es obligatorio"})
    @MaxLength(50,{message: "tipo_muestra tiene un máximo de 50 caracteres"})
    tipo_muestra: string;

    @IsString( { message: "etiqueta_lab es texto"})
    @IsNotEmpty( { message: "etiqueta_lab es obligatorip"})
    @MaxLength(30,{ message: "etiqueta_lab debe tener máximo de 30 caracteres"})
    etiqueta_lab: string;

    @IsUUID(4, { message: 'id_calicata debe ser uuuid v4 válido' })
    @IsNotEmpty({ message: 'id_calicata es obligatorio' })
    id_calicata: string;
}