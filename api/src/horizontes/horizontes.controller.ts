import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { HorizontesService } from './horizontes.service';
import { CreateHorizonteDto } from './dto/create-horizonte.dto';
import { UpdateHorizonteDto } from './dto/update-horizonte.dto';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('horizontes')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class HorizontesController {
  constructor(private readonly horizontesService: HorizontesService) {}

  @Post()
  @Roles('Consultor')
  create(@Body() createHorizonteDto: CreateHorizonteDto, @Req() req: any) {
    return this.horizontesService.crearHorizonte(createHorizonteDto, req.user);
  }

  @Get()
  @Roles('Consultor', 'Revisor')
  findAll(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.horizontesService.obtenerHorizontesDeCalicata(id, req.user);
  }

  @Get(':id')
  @Roles('Consultor', 'Revisor')
  findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.horizontesService.obtenerHorizonte(id, req.user);
  }

  @Patch(':id')
  @Roles('Consultor')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() updateHorizonteDto: UpdateHorizonteDto, @Req() req:any) {
    return this.horizontesService.actualizarHorizonte(id, updateHorizonteDto, req.user);
  }

  @Delete(':id')
  @Roles('Consultor')
  remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    return this.horizontesService.eliminarHorizonte(id, req.user);
  }
}
