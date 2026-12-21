import { Module } from '@nestjs/common';
import { HorizontesService } from './horizontes.service';
import { HorizontesController } from './horizontes.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HorizonteEntity } from './entities/horizonte.entity';

@Module({
  imports:[TypeOrmModule.forFeature([HorizonteEntity])], 
  controllers: [HorizontesController],
  providers: [HorizontesService],
})
export class HorizontesModule {}
