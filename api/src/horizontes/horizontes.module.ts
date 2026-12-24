import { Module } from '@nestjs/common';
import { HorizontesService } from './horizontes.service';
import { HorizontesController } from './horizontes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HorizonteEntity } from './entities/horizonte.entity';
import { CalicatasModule } from '../calicatas/calicatas.module';

@Module({
  imports:[TypeOrmModule.forFeature([HorizonteEntity]), CalicatasModule], 
  controllers: [HorizontesController],
  providers: [HorizontesService],
  exports: [HorizontesService]
})
export class HorizontesModule {}
