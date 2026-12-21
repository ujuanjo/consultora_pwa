import { Module } from '@nestjs/common';
import { ProyectosService } from './proyectos.service';
import { ProyectosController } from './proyectos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProyectoEntity } from './entities/proyecto.entity';

@Module({
  imports:[TypeOrmModule.forFeature([ProyectoEntity])], 
  controllers: [ProyectosController],
  providers: [ProyectosService],
})
export class ProyectosModule {}
