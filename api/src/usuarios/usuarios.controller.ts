import { Body, Controller, Delete, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('usuarios')
@UseGuards(FirebaseAuthGuard)
export class UsuariosController {
	
	constructor(private readonly usuariosService: UsuariosService) { }

	@Post('sync')
	syncUser(
		@Req() req: any,
		@Body() body?: { nombre_usuario?: string; apellido_usuario?: string },
	) {
		return this.usuariosService.syncUser(req.firebaseUser, body);
	}

	@Get()
	@UseGuards(RolesGuard)
	@Roles('Administrador', 'Revisor')
	findAll() {
		return this.usuariosService.findAll();
	}

	@Patch(':id/rol')
	@UseGuards(RolesGuard)
	@Roles('Administrador')
	updateRol(@Param('id') id: string, @Body('id_rol') id_rol: number) {
		return this.usuariosService.updateRol(id, id_rol);
	}

	@Delete(':id')
	@UseGuards(RolesGuard)
	@Roles('Administrador')
	remove(@Param('id') id: string) {
		return this.usuariosService.remove(id);
	}
}
