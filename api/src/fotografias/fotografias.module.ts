import { Module } from '@nestjs/common';
import { FotografiasService } from './fotografias.service';
import { FotografiasController } from './fotografias.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FotografiaEntity } from './entities/fotografia.entity';
import { CalicatasModule } from '../calicatas/calicatas.module';

@Module({
  imports:[TypeOrmModule.forFeature([FotografiaEntity]), CalicatasModule], 
  controllers: [FotografiasController],
  providers: [FotografiasService],
  exports: [FotografiasService]
})
export class FotografiasModule {}
