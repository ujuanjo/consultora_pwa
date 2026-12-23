import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseUUIDPipe } from '@nestjs/common';
import { PrediosService } from './predios.service';
import { CreatePredioDto } from './dto/create-predio.dto';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('predios')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class PrediosController {
	constructor(private readonly prediosService: PrediosService) {}

	@Post()
	@Roles('Consultor')
	create(@Body() createPredioDto: CreatePredioDto, @Req() req: any) {
		return this.prediosService.crearPredio(createPredioDto, req.user);
	}

	@Get('proyecto/:idProyecto')
	@Roles('Consultor', 'Revisor')
	findAllByProyect(@Param('idProyecto', ParseUUIDPipe) id: string, @Req() req: any) {
		return this.prediosService.obtenerPrediosDelProyecto(id, req.user);
	}

	@Get(':id')
	@Roles('Consultor', 'Revisor')
	findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req:any) {
		return this.prediosService.obtenerPredio(id, req.user);
	}

	// @Patch(':id')
	// update(@Param('id') id: string, @Body() updatePredioDto: UpdatePredioDto) {
	// 	return this.prediosService.update(+id, updatePredioDto);
	// }

	@Delete(':id')
	@Roles('Consultor')
	remove(@Param('id', ParseUUIDPipe) id: string, @Req() req:any) {
		return this.prediosService.eliminarPredio(id, req.user);
	}
}
