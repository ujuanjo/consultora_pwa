import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { UsuarioEntity } from './entities/usuario.entity';

@Injectable()
export class UsuariosService {

	constructor(
		@InjectRepository(UsuarioEntity)
		private readonly usuarioRepo: Repository<UsuarioEntity>,
		@Inject('FIREBASE_ADMIN')
		private readonly firebaseApp: App,
	) {}
	
	// método que usa firebase guard en cada petición
	findOneById(id_usuario: string) {
		return this.usuarioRepo.findOneBy({ id_usuario });
	}

	//registro de user x primera vez 
	async syncUser(firebaseUser: any, body?: { nombre_usuario?: string; apellido_usuario?: string }) {

		const existe = await this.findOneById(firebaseUser.uid);  
		if (existe) return existe;  

		const nuevo = this.usuarioRepo.create({   
			id_usuario: firebaseUser.uid,  
			email: firebaseUser.email,
			nombre_usuario: body?.nombre_usuario || 'Usuario',
			apellido_usuario: body?.apellido_usuario || 'Nuevo',
			id_rol: 4, // id del user por defecto al registrarse
		});

		await this.usuarioRepo.save(nuevo);
		return this.findOneById(firebaseUser.uid);
	}
	
	
	//para que admin pueda obtener todos los usuarios registrados
	findAll() {

		return this.usuarioRepo.find({ order: { nombre_usuario: 'ASC' } });
	}
	
	
	//para que admin pueda actualizar rol user
	async updateRol(id_usuario: string, id_rol: number) {
		const usuario = await this.findOneById(id_usuario);
		if (!usuario) throw new NotFoundException('El usuario no se ha encontrado');

		usuario.id_rol = id_rol;
		await this.usuarioRepo.save(usuario);
		return this.findOneById(id_usuario);
	}

	// remover usuario, solo podrá realizarlo el administrador
	async remove(id_usuario: string) {
		const usuario = await this.findOneById(id_usuario);
		if (!usuario) throw new NotFoundException('Usuario no encontrado');

		await this.usuarioRepo.remove(usuario);
		await getAuth(this.firebaseApp)
			.deleteUser(id_usuario)
			.catch(() => null);

		return { message: 'Usuario eliminado correctamente' };
	}
}
