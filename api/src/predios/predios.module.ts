import { Module } from '@nestjs/common';
import { PrediosService } from './predios.service';
import { PrediosController } from './predios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PredioEntity } from './entities/predio.entity';
import { ProyectosModule } from '../proyectos/proyectos.module';

@Module({
  imports:[TypeOrmModule.forFeature([PredioEntity]), ProyectosModule], //importo proyectosmodule para poder hacer uso de obtenerProyecto
  controllers: [PrediosController],
  providers: [PrediosService],
  exports: [PrediosService]
})
export class PrediosModule {}
