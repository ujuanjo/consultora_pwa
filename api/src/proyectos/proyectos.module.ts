import { Module } from '@nestjs/common';
import { ProyectosService } from './proyectos.service';
import { ProyectosController } from './proyectos.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProyectoEntity } from './entities/proyecto.entity';

@Module({
  imports:[TypeOrmModule.forFeature([ProyectoEntity])], 
  controllers: [ProyectosController],
  providers: [ProyectosService],
  //necesito exportar esto para hacer la validación de verificar el proyecto dentro de 
  //prediosservice, usaré el método obtenerProyecto padre>hijo
  exports: [ProyectosService]
})
export class ProyectosModule {}
