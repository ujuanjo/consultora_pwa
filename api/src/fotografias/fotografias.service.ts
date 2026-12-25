import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FotografiaEntity } from './entities/fotografia.entity';
import { Repository } from 'typeorm';
import { CalicatasService } from '../calicatas/calicatas.service';
import { CreateFotografiaDto } from './dto/create-fotografia.dto';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import 'multer';

@Injectable()
export class FotografiasService {

    //inicializacion del cliente de supabase
    private supabase: SupabaseClient;
    //contenedor de fotos en Supabase
    private readonly bucketName: 'fotos-calicata' = 'fotos-calicata';

    constructor(
        @InjectRepository(FotografiaEntity)
        private readonly fotografiaRepo: Repository<FotografiaEntity>,
        private readonly calicatasService: CalicatasService,
    ) {
        this.supabase = createClient(
            process.env.SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )
    }

    async crearFoto(createFotografiaDto: CreateFotografiaDto, file: Express.Multer.File, user: UsuarioEntity,) {
        
        if (!file) {
            throw new BadRequestException('Archivo deimagen es obligatorio');
        }

        await this.calicatasService.obtenerCalicata(createFotografiaDto.id_calicata, user)
        // por si fotografia con esa id ya existe
        const yaExiste = await this.fotografiaRepo.findOneBy({ id_foto: createFotografiaDto.id_foto })
        if (yaExiste) return yaExiste;

        //por si ya existe el número foto
        const yaExisteNumero = await this.fotografiaRepo.findOneBy({
            id_calicata: createFotografiaDto.id_calicata,
            numero_foto: createFotografiaDto.numero_foto,
        })
        if (yaExisteNumero) {
            throw new ConflictException('ya existe una foto con ese numero_foto')
        }
        //variable para definir como se va a guardar foto
        const extension = file.originalname.split('.').pop() || 'jpg';
        const filePath = `${createFotografiaDto.id_calicata}/${createFotografiaDto.id_foto}.${extension}`;

        //lamamos al servicio de almacenamiento de supabase y extraemos prop error definiendola errorSubida
        const { error: errorSubida } = await this.supabase.storage
            .from(this.bucketName) //indica el bucket donde vamos a guardar foto( fotos-calicata)
            .upload(filePath, file.buffer, { //indica la ruta se subida que ya definimos en filPath y el formato
                contentType: file.mimetype,
                upsert: true, //en caso de que ya exista archivo con el el mismo path, se sobreescribe
            });
        
        //en caso de que haya errores en la subida
        if (errorSubida) {
            throw new InternalServerErrorException(`Error al subir imagen: ${errorSubida.message}`);
        }

        // de nuevo accedemos al servicio de almacenamiento y extraemos objeto data y lo definimos como publicUrlData
        const { data: publicUrlData } = this.supabase.storage
            .from(this.bucketName) // fotos.calicata
            .getPublicUrl(filePath); //generamos enlace https publico permanente de la foto subida
        
        // guardamos registro creado
        return await this.fotografiaRepo.save(this.fotografiaRepo.create({...createFotografiaDto,url_foto: publicUrlData.publicUrl})
        );
    }

    async obtenerFotosdeCalicata(id_calicata: string, user: UsuarioEntity) {
        
        await this.calicatasService.obtenerCalicata(id_calicata, user)

        return this.fotografiaRepo.find({
            where: { id_calicata },
            order: { numero_foto: 'asc'}
        })
    }

    async obtenerFoto(id_foto: string, user: UsuarioEntity) {

        const foto = await this.fotografiaRepo.findOne({
            where: { id_foto },
            relations: { calicata: { predio: { proyecto: true } } }
        });

        if (!foto) {
            throw new NotFoundException('fotografia no encontrada');
        }
        if (user.rol.nombre_rol === 'Consultor' && foto.calicata.predio.proyecto.usuario.id_usuario !== user.id_usuario) {
            throw new ForbiddenException('no se tienen los permisos necesarios para acceder a la fotografia');
        }

        return foto;
    }

    async eliminarFoto(id_foto: string, user: UsuarioEntity) {

        //necesitamos eliminar tanto el archivo físico en supabase como la ruta
        const foto = await this.obtenerFoto(id_foto, user);

        const marcador = `/object/public/${this.bucketName}/`; //texto fijo que está antes de ruta
        const indice = foto.url_foto.indexOf(marcador); //psoicion extacta donde empieza ruta del archivo

        if (indice !== -1) { //verifica que encontró la ruta si es -1 no lo encontró
            const filePath = foto.url_foto.substring(indice + marcador.length); //recorta la url desde marcador hasta el final obteniendo solo ruta interna en bucket de foto
            await this.supabase.storage.from(this.bucketName).remove([filePath]); //borra la foto del bucket
        }

        await this.fotografiaRepo.remove(foto);
        return { message: 'fotografía eliminada correctametne' };
    }
}
