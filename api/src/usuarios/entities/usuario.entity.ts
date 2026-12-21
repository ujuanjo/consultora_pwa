import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm';
import { RolEntity } from './rol.entity';
import { ProyectoEntity } from '../../proyectos/entities/proyecto.entity';

@Entity('usuario')
export class UsuarioEntity {

    // id va a ser generado por Firebase Auth
    @PrimaryColumn({ name: 'id_usuario', length: 128 })
    id_usuario: string;

    @Column({ name: 'nombre_usuario', length: 60 })
    nombre_usuario: string;

    @Column({ name: 'apellido_usuario', length: 60 })
    apellido_usuario: string;

    @Column({ name: 'email', length: 120, unique: true })
    email: string
    // Al registrarse por primera vez un usuario queda por defecto con el rol 4 que es Pendiente
    @Column({ name: 'id_rol', default: 4 })
    id_rol: number;

    // eager:true cuando use método de findOne() solo me traerá datos el user y no de user+rol
    @ManyToOne(() => RolEntity, (rol) => rol.usuarios,{ eager: true })
    @JoinColumn({ name: 'id_rol' })
    rol: RolEntity;

    @OneToMany(() => ProyectoEntity, (proyecto) => proyecto.usuario)
    proyectos: ProyectoEntity[];
}
