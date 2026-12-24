import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateHorizonteDto } from './dto/create-horizonte.dto';
import { UpdateHorizonteDto } from './dto/update-horizonte.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HorizonteEntity } from './entities/horizonte.entity';
import { CalicatasService } from '../calicatas/calicatas.service';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';

@Injectable()
export class HorizontesService {

	constructor(
		@InjectRepository(HorizonteEntity)
		private readonly horizonteRepo: Repository<HorizonteEntity>,
		private readonly calicatasService: CalicatasService

	){}

	async crearHorizonte(createHorizonteDto: CreateHorizonteDto, user: UsuarioEntity) {

		if (createHorizonteDto.profundidad_hasta <= createHorizonteDto.profundidad_desde) {
			throw new BadRequestException('profundidad_hasta debe ser mayor que profundidad_desde')
		}

		await this.calicatasService.obtenerCalicata(createHorizonteDto.id_calicata, user);

		const yaExiste = await this.horizonteRepo.findOneBy({ id_horizonte: createHorizonteDto.id_horizonte });
		if (yaExiste) return yaExiste;

		try {
			return await this.horizonteRepo.save(this.horizonteRepo.create(createHorizonteDto));
			
		} catch (error: any) {
			if (error?.code === '23505') {
				throw new ConflictException(`El horizonte cuyo numero_horizonte es N° ${createHorizonteDto.numero_horizonte} ya existe en esta calicata`)
			}
			throw error;
		} 
		
	}

	async obtenerHorizontesDeCalicata(id_calicata: string, user: UsuarioEntity) {

		await this.calicatasService.obtenerCalicata(id_calicata, user)

		return this.horizonteRepo.find({
			where: { id_calicata },
			order: { numero_horizonte: 'asc'}
		})
	}

	async obtenerHorizonte(id_horizonte: string, user: UsuarioEntity) {
		
		const horizonte = await this.horizonteRepo.findOne({
			where: { id_horizonte },
			relations: { calicata: { predio: { proyecto: true } } }
		});

		if (!horizonte) throw new NotFoundException('No se ha encontrado horizonte')
		
		if (user.rol.nombre_rol === 'Consultor' && horizonte.calicata.predio.proyecto.id_usuario !== user.id_usuario) {
			throw new ForbiddenException('El usuario no tiene permisos para trabajar en este horizonte')
		}

		return horizonte;
	}

	async actualizarHorizonte(id_horizonte: string, updateHorizonteDto: UpdateHorizonteDto, user: UsuarioEntity) {

		const horizonte = await this.obtenerHorizonte(id_horizonte, user)

		const prof_desde = updateHorizonteDto.profundidad_desde ?? horizonte.profundidad_desde;
		const prof_hasta = updateHorizonteDto.profundidad_hasta ?? horizonte.profundidad_hasta;
		if (prof_hasta <= prof_desde) {
			throw new BadRequestException('profundidad_desde no puede ser mayor o igual que profundidad_hasta')
		}

		Object.assign(horizonte, updateHorizonteDto)
		return this.horizonteRepo.save(horizonte)
	}

	async eliminarHorizonte(id_horizonte: string, user: UsuarioEntity) {
		
		const horizonte = await this.obtenerHorizonte(id_horizonte, user) 
		await this.horizonteRepo.remove(horizonte)

		return { message : "horizonte ha sido eliminado exitosamente"}

		
	}
}
