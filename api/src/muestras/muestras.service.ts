import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MuestraEntity } from './entities/muestra.entity';
import { Repository } from 'typeorm';
import { CalicatasService } from '../calicatas/calicatas.service';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';
import { CreateMuestraDto } from './dto/create-muestra.dto';

@Injectable()
export class MuestrasService {

    constructor(
        @InjectRepository(MuestraEntity)
        private readonly muestraRepo: Repository<MuestraEntity>,
        private readonly calicatasService: CalicatasService
    ) { }

    async crearMuestra(createMuestraDto: CreateMuestraDto, user: UsuarioEntity) {

        await this.calicatasService.obtenerCalicata(createMuestraDto.id_calicata, user);

        const yaExiste = await this.muestraRepo.findOneBy({ id_muestra: createMuestraDto.id_muestra });
        if (yaExiste) return yaExiste;

        return await this.muestraRepo.save(this.muestraRepo.create(createMuestraDto));
    }

    async obtenerMuestrasCalicata(id_calicata: string, user: UsuarioEntity) {

        await this.calicatasService.obtenerCalicata(id_calicata, user)

        return this.muestraRepo.find({
            where: { id_calicata },
            order: {etiqueta_lab: 'ASC'}
        })
        
    }

    async obtenerMuestra(id_muestra: string, user: UsuarioEntity) {

        const muestra = await this.muestraRepo.findOne({
            where: { id_muestra },
            relations: { calicata : { predio : {proyecto: true} }}
        })

        if (!muestra) throw new NotFoundException('muestra no encontrada')
        
        if (user.rol.nombre_rol === 'Consultor' && muestra.calicata.predio.proyecto.id_usuario !== user.id_usuario) {
            throw new ForbiddenException('no tienes permisos para visualizar esta muestra');
        }

        return muestra;
        
    }

    async eliminarMuestra(id_muestra: string, user: UsuarioEntity) {

        const muestra = await this.obtenerMuestra(id_muestra, user)
        
        await this.muestraRepo.remove(muestra)
        
        return {message: "muestra eliminada correctamente"}
    }
}
