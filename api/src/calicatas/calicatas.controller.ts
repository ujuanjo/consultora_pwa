import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { CalicatasService } from './calicatas.service';
import { CreateCalicataDto } from './dto/create-calicata.dto';
import { UpdateCalicataDto } from './dto/update-calicata.dto';
import { RolesGuard } from '../auth/roles.guard';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('calicatas')
@UseGuards(FirebaseAuthGuard, RolesGuard )
export class CalicatasController {

    constructor(private readonly calicatasService: CalicatasService) {}

    @Post()
    @Roles('Consultor')
    create(@Body() createCalicataDto: CreateCalicataDto, @Req() req: any) {
        return this.calicatasService.crearCalicata(createCalicataDto, req.user);
    }

    @Get()
    @Roles('Consultor', 'Revisor')
    findAll(@Param ('id', ParseUUIDPipe) id:string, @Req() req:any) {
        return this.calicatasService.obtenerCalicatasDelPredio(id, req.user);
    }

    @Get(':id')
    @Roles('Consultor', 'Revisor')
    findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req:any) {
        return this.calicatasService.obtenerCalicata(id, req.user);
    }

    @Patch(':id')
    @Roles('Consultor')
    update(@Param('id', ParseUUIDPipe) id: string, @Body() updateCalicataDto: UpdateCalicataDto, @Req() req:any) {
        return this.calicatasService.actualizarCalicata(id, updateCalicataDto, req.user);
    }

    @Delete(':id')
    @Roles('Consultor')
    remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
        return this.calicatasService.eliminarCalicata(id, req.user);
    }
}
