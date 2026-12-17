import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CatalogoEntity } from './entities/catalogo.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CatalogosService {

    constructor(
        @InjectRepository(CatalogoEntity)
        private readonly catalogoRepo: Repository<CatalogoEntity>,

    ) { }
    
    findAll() {
        return this.catalogoRepo.find({
            order: { criterio: 'ASC', orden: 'ASC' },
        });
    }
}
