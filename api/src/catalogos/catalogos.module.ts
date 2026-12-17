import { Module } from '@nestjs/common';
import { CatalogosService } from './catalogos.service';
import { CatalogosController } from './catalogos.controller';
import { CatalogoEntity } from './entities/catalogo.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({ 
  // agrego el import de Entity (tabla)
  imports:[TypeOrmModule.forFeature([CatalogoEntity])],   
  controllers: [CatalogosController],
  providers: [CatalogosService],
})
export class CatalogosModule {}
