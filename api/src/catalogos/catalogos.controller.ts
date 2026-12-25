import { Controller, Get, UseGuards } from '@nestjs/common';
import { CatalogosService } from './catalogos.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('catalogos')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class CatalogosController {

    constructor(private readonly catalogosService: CatalogosService) { }
    
    @Get()
    @Roles('Consultor')
    findAll() {
        return this.catalogosService.findAll();
    }
}
