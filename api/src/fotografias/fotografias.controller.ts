import { BadRequestException, Body, Controller, Delete, Get, Param, ParseUUIDPipe, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FotografiasService } from './fotografias.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { Roles } from '../auth/roles.decorator';
import { CreateFotografiaDto } from './dto/create-fotografia.dto';
import 'multer';

@Controller('fotografias')
@UseGuards(FirebaseAuthGuard, RolesGuard)
export class FotografiasController {

	constructor(private readonly fotografiasService: FotografiasService) { }
	
	//a diferencia de los otros post de endpoints anteriores, este es una solicitud htp hibrida, ya que recibe tanto texto como archivo binario
	//@UseInterceptors permite interceptar petición antes de entrar al método y busca el campo file en el FormDta que viene de Angular y lo carga en la memoria
	//desde acá también rechazamos archivos que sean mayores a 10 megabytes y validamos que sea un archivo de tipo fotografia
	@Post()
    @Roles('Consultor')
	@UseInterceptors(FileInterceptor('file', {
		limits: { fileSize: 10 * 1024 * 1024 }, fileFilter: (_req, file, cb) => {
			if (!file.mimetype.match(/^image\/(jpeg|jpg|png|webp)$/)) {
				return cb(new BadRequestException('Solo se permiten imágenes (JPG, PNG, WEBP)'), false)} cb(null, true)}}))
	create(@Body() createFotografiaDto: CreateFotografiaDto, @UploadedFile() file: Express.Multer.File, @Req() req: any) {
		return this.fotografiasService.crearFoto(createFotografiaDto, file, req.user)
	}

	@Get('calicata/:idCalicata')
	@Roles('Consultor', 'Revisor')
	findByCalicata(@Param('idCalicata', ParseUUIDPipe) idCalicata: string, @Req() req: any) {
		return this.fotografiasService.obtenerFotosdeCalicata(idCalicata, req.user);
	}

	@Get(':id')
	@Roles('Consultor', 'Revisor')
	findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
		return this.fotografiasService.obtenerFoto(id, req.user);
	}

	@Delete(':id')
	@Roles('Consultor')
	remove(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
		return this.fotografiasService.eliminarFoto(id, req.user);
	}
}

