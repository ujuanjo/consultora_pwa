import { Module } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { ReportesController } from './reportes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalicataEntity } from '../calicatas/entities/calicata.entity';
import { PredioEntity } from '../predios/entities/predio.entity';
import { ProyectoEntity } from '../proyectos/entities/proyecto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ProyectoEntity, PredioEntity, CalicataEntity])],
  controllers: [ReportesController],
  providers: [ReportesService],
})
export class ReportesModule {}
