import { Column, Entity, OneToMany, PrimaryColumn } from "typeorm";   
import { UsuarioEntity } from "./usuario.entity";

@Entity('rol')
export class RolEntity {

    @PrimaryColumn({ name: 'id_rol' })
    id_rol: number;

    @Column({ name: 'nombre_rol', length: 30, unique:true})
    nombre_rol: string;

    @Column({ name: 'descripcion_rol', length: 150 })
    descripcion_rol: string;

    @OneToMany(() => UsuarioEntity, (usuario) => usuario.rol)
    usuarios: UsuarioEntity[];

}