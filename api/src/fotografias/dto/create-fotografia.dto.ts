import { Type } from "class-transformer";
import { IsInt, IsNotEmpty, IsOptional, IsUUID, MaxLength, Min, IsString } from "class-validator";


export class CreateFotografiaDto {

    @IsUUID(4, { message: "id_foto debe ser un uuuid v4 válido" })
    @IsNotEmpty({ message: "id_foto es obligatorio" })
    id_foto: string;

    @Type(() => Number)
    @IsInt({ message: "numero_foto es un numero entero" })
    @Min(1, { message: "numero_foto es un entero mayor aa 0" })
    @IsNotEmpty({ message: "numero_foto es obligatorio" })
    numero_foto: number;
        
    //Angular no nos enviará la url si no que envía la foto como un archivo multipart/form data, luego acá en la api
    //tenemos que subir esa foto es supabase storage y de ahí obtenemos la url
    //url_foto

    @IsString({ message: "descripcion_foto es de tipo texto" })
    @IsOptional()
    @MaxLength(255, { message: "descipcion_foto tiene como máximo 255 caracteres"})
    descripcion_foto: string;

    @IsUUID(4, { message: "id_calicata deber ser un uuid v4 válido"})
    @IsNotEmpty({ message: "id_calicata es obligatoria"})
    id_calicata: string;
    
    
    



}