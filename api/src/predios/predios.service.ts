import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePredioDto } from './dto/create-predio.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PredioEntity } from './entities/predio.entity';
import { Repository } from 'typeorm';
import { ProyectosService } from '../proyectos/proyectos.service';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';



@Injectable()
export class PrediosService {

	constructor(
		@InjectRepository(PredioEntity)
		private readonly predioRepo: Repository<PredioEntity>,
		private readonly proyectosService: ProyectosService
	) { }
	
	async crearPredio(createPredioDto: CreatePredioDto, user: UsuarioEntity) {
		
		//acá uso el método de proyecto service para verificar proyecto
		await this.proyectosService.obtenerProyecto(createPredioDto.id_proyecto, user)
        
		const yaExiste = await this.predioRepo.findOneBy({ id_predio: createPredioDto.id_predio })
		if (yaExiste) return yaExiste;

		try {
			return await this.predioRepo.save(this.predioRepo.create(createPredioDto))
		}
		catch (error: any) {
			if (error?.code === '23505') {
				throw new ConflictException(`Ya existe un predio con el mismo nombre: "${createPredioDto.nombre_predio}, al ser unique no se puede duplicar"`);
			}
			throw error;
		}
    }

	async obtenerPrediosDelProyecto(id_proyecto: string, user: UsuarioEntity) {
		
		//de nuevo requermos validar que proyecto exista
		await this.proyectosService.obtenerProyecto(id_proyecto, user)

		return this.predioRepo.find({
			where: { id_proyecto },
			order: { fecha_terreno : 'DESC'}
		})
        
    }

	async obtenerPredio(id_predio: string, user: UsuarioEntity) {
        
		const predio = await this.predioRepo.findOne({
			where: { id_predio },
			relations: { proyecto: true, calicatas: true }
		});

		if (!predio) throw new NotFoundException('No se ha encontrado este predio')
    
		if (user.rol.nombre_rol === 'Consultor' && predio.proyecto.id_usuario !== user.id_usuario) {
			throw new ForbiddenException('usuario sin los permisos para acceder a este predio');
		}
		return predio;
	}



    // update(id: number, updatePredioDto: UpdatePredioDto) {
    //   return `This action updates a #${id} predio`;
    // }

	async eliminarPredio(id_predio: string, user: UsuarioEntity) {

		const predio = await this.obtenerPredio(id_predio, user)
		await this.predioRepo.remove(predio)
		return { message: 'predio eliminado correctamente'}
	}
}
