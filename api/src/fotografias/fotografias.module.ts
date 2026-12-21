import { Module } from '@nestjs/common';
import { FotografiasService } from './fotografias.service';
import { FotografiasController } from './fotografias.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FotografiaEntity } from './entities/fotografia.entity';

@Module({
  imports:[TypeOrmModule.forFeature([FotografiaEntity])], 
  controllers: [FotografiasController],
  providers: [FotografiasService],
})
export class FotografiasModule {}
