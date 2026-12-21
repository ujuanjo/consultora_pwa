import { Module } from '@nestjs/common';
import { PrediosService } from './predios.service';
import { PrediosController } from './predios.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PredioEntity } from './entities/predio.entity';

@Module({
  imports:[TypeOrmModule.forFeature([PredioEntity])], 
  controllers: [PrediosController],
  providers: [PrediosService],
})
export class PrediosModule {}
