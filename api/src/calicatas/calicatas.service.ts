import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCalicataDto } from './dto/create-calicata.dto';
import { UpdateCalicataDto } from './dto/update-calicata.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { PrediosService } from '../predios/predios.service';
import { CalicataEntity } from './entities/calicata.entity';
import { Repository } from 'typeorm';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';

@Injectable()
export class CalicatasService {

    constructor(
        @InjectRepository(CalicataEntity)
        private readonly calicataRepo: Repository<CalicataEntity>,
        private readonly prediosService: PrediosService
    ){}


    async crearCalicata(createCalicataDto: CreateCalicataDto, user: UsuarioEntity) {
        
        //al igual que en predio validamos que predio exista y pertenezca al proyecto del ususario consultor
        await this.prediosService.obtenerPredio(createCalicataDto.id_predio, user)

        const yaExiste = await this.calicataRepo.findOneBy({ id_calicata: createCalicataDto.id_calicata })

        if (yaExiste) return yaExiste;

        try {
            const nuevaCalicata = this.calicataRepo.create({
                ...createCalicataDto,
                //escribimos solo los atributos que requieran conversión
                utm_este: createCalicataDto.utm_este.toString(),
                utm_norte: createCalicataDto.utm_norte.toString(),
                precision_gps: createCalicataDto.precision_gps.toString(),
                pendiente_valor: createCalicataDto.pendiente_valor?.toString(),
                profundidad_efectiva: createCalicataDto.profundidad_efectiva?.toString(),
                
            })
            return await this.calicataRepo.save(nuevaCalicata)
        }
        catch (error: any) {
            if (error?.code === '23505') {
                throw new ConflictException(`Ya existe la calicata N° ${createCalicataDto.numero_calicata} en este predio`,
                );
            }
            throw error
        }
    }

    async obtenerCalicatasDelPredio(id_predio: string, user: UsuarioEntity) {
        
        await this.prediosService.obtenerPredio(id_predio, user)

        return this.calicataRepo.find({
            where: { id_predio },
            order: { numero_calicata: 'asc'}
        })

    }

    async obtenerCalicata(id_calicata: string, user: UsuarioEntity) {

        const calicata = await this.calicataRepo.findOne({
            where: { id_calicata },
            relations: {
                predio: { proyecto: true },
                horizontes: true,
                muestras: true,
                fotografias: true,
            },
        });
        if (!calicata)
            throw new NotFoundException('No se encuentra esta calicata');
        // igual que en predio si usuario consultor no es el propietario de la calicata, este no puede acceder a ella
        if (user.rol.nombre_rol === 'Consultor' && calicata.predio.proyecto.id_usuario !== user.id_usuario) {
            throw new ForbiddenException('No se tienen los permisos para acceder a esta calicata')
        }
        return calicata;
    }

    async actualizarCalicata(id_calicata: string, updateCalicataDto: UpdateCalicataDto, user: UsuarioEntity) {
        
        const calicata = await this.obtenerCalicata(id_calicata, user)

        Object.assign(calicata, {
            ...updateCalicataDto,
            //de nuevo solo se especifican los atributos que deben pasar a string ya que son valores numéricos
            ...(updateCalicataDto.pendiente_valor !== undefined && {
                pendiente_valor: updateCalicataDto.pendiente_valor.toString(),
            }),
            ...(updateCalicataDto.profundidad_efectiva !== undefined && {
                profundidad_efectiva: updateCalicataDto.profundidad_efectiva.toString(),
            }),
        });
        return this.calicataRepo.save(calicata)
    }

    async eliminarCalicata(id_calicata: string, user: UsuarioEntity) {

        const calicata = await this.obtenerCalicata(id_calicata, user);
        await this.calicataRepo.remove(calicata)
        return { message: "Calicata eliminada correctamentre"}
        
    }
}
