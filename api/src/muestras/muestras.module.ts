import { Module } from '@nestjs/common';
import { MuestrasService } from './muestras.service';
import { MuestrasController } from './muestras.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MuestraEntity } from './entities/muestra.entity';

@Module({
  imports:[TypeOrmModule.forFeature([MuestraEntity])], 
  controllers: [MuestrasController],
  providers: [MuestrasService],
})
export class MuestrasModule {}
