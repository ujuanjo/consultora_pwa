import { Module } from '@nestjs/common';
import { MuestrasService } from './muestras.service';
import { MuestrasController } from './muestras.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MuestraEntity } from './entities/muestra.entity';
import { CalicatasModule } from '../calicatas/calicatas.module';

@Module({
  imports:[TypeOrmModule.forFeature([MuestraEntity]), CalicatasModule], 
  controllers: [MuestrasController],
  providers: [MuestrasService],
  exports: [MuestrasService]
})
export class MuestrasModule {}
