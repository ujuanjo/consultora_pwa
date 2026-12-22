import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { ProyectosService } from './proyectos.service';
import { CreateProyectoDto } from './dto/create-proyecto.dto';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';


@Controller('proyectos')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class ProyectosController {

	constructor(private readonly proyectosService: ProyectosService) {}

	@Post()
	@Roles('Consultor')
	create(@Body() createProyectoDto: CreateProyectoDto, @Req() req: any) {
		return this.proyectosService.crearProyecto(createProyectoDto, req.user);
	}

	@Get()
	@Roles('Consultor', 'Revisor')
	findAll(@Req() req:any) {
		return this.proyectosService.obtenerTodos(req.user);
	}

	@Get(':id')
	@Roles('Consultor', 'Revisor')
	findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
		return this.proyectosService.obtenerProyecto(id, req.user);
	}

	// @Patch(':id')
	// update(@Param('id') id: string, @Body() updateProyectoDto: UpdateProyectoDto) {
	// 	return this.proyectosService.update(+id, updateProyectoDto);
	// }

	@Delete(':id')
	@Roles('Consultor')
	remove(@Param('id', ParseUUIDPipe) id: string, @Req() req:any) {
		return this.proyectosService.eliminarProyecto(id, req.user);
	}
}
