import { Body, Controller, Delete, Get, Param, ParseArrayPipe, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { MuestrasService } from './muestras.service';
import { RolesGuard } from '../auth/roles.guard';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { CreateMuestraDto } from './dto/create-muestra.dto';

@Controller('muestras')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class MuestrasController {

    constructor(private readonly muestrasService: MuestrasService) { }
    
    @Post()
    @Roles('Consultor')
    create(@Body() createMuestraDto: CreateMuestraDto, @Req() req: any) {
        return this.muestrasService.crearMuestra(createMuestraDto, req.user)
    }

    @Get()
    @Roles('Consultor', 'Revisor')
    findAll(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
        return this.muestrasService.obtenerMuestrasCalicata(id, req.user)
    }

    @Get(':id')
    @Roles('Consultor', 'Revisor')
    findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
        return this.muestrasService.obtenerMuestra(id, req.user)
    }

    @Delete(':id')
    @Roles('Consultor')
    remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
        return this.muestrasService.eliminarMuestra(id, req.user)
    }

}
