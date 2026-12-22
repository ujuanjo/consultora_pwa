import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProyectoDto } from './dto/create-proyecto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ProyectoEntity } from './entities/proyecto.entity';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';

@Injectable()
export class ProyectosService {

    constructor(
        @InjectRepository(ProyectoEntity)
        private readonly proyectoRepo: Repository<ProyectoEntity>
    ){}


    async crearProyecto(createProyectoDto: CreateProyectoDto, user: UsuarioEntity) {
        
        const yaExiste = await this.proyectoRepo.findOneBy({ id_proyecto: createProyectoDto.id_proyecto })
        if (yaExiste) {
            // en caso de hacer uso de aplicación en dispostivos compartidos
            if (yaExiste.id_usuario !== user.id_usuario) {
                throw new ForbiddenException('El proyecto pertenece a otro usuario');
            }
            return yaExiste;
        }
        try {
            return await this.proyectoRepo.save(
                this.proyectoRepo.create({ ...createProyectoDto, id_usuario: user.id_usuario }),
            )
        } catch (error:any) {
            if (error.code === '23505') {
                throw new ConflictException(`Ya existe un proyecto con el mismo nombre: "${createProyectoDto.nombre_proyecto}, al ser unique no se puede duplicar"`,
                );
            }
        throw error;
        } 
    }

    obtenerTodos(user: UsuarioEntity) {
        
        const esRevisor = user.rol.nombre_rol === 'Revisor';
        return this.proyectoRepo.find({
            where: esRevisor ? {} : { id_usuario: user.id_usuario },
            relations: esRevisor ? { usuario: true}: {},
            order: { fecha_inicio_proyecto: 'DESC' },
        });
    }

    async obtenerProyecto(id_proyecto: string, user: UsuarioEntity) {

        const proyecto = await this.proyectoRepo.findOne({
            where: { id_proyecto },
            relations: { usuario: true, predios: true }
        });

        if (!proyecto) throw new NotFoundException('No se ha encontrado este proyecto') 
        
        if (user.rol.nombre_rol === 'Consultor' && proyecto.id_usuario !== user.id_usuario) {
            throw new ForbiddenException('Usuario sin los permisos necesarios para ver el proyecto')
        }

        return proyecto;
    }

    //No se hará método para este endpoint ya que no se utilizará en sistema
    // update(id: number, updateProyectoDto: UpdateProyectoDto) {
    //     return `This action updates a #${id} proyecto`;
    // }

    async eliminarProyecto(id_proyecto: string, user: UsuarioEntity) {

        const proyecto = await this.obtenerProyecto(id_proyecto, user);
        await this.proyectoRepo.remove(proyecto);

        return { message: 'Proyecto eliminado correctamente' };

        
    }
}
