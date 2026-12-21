import { Column, Entity, ManyToOne, PrimaryColumn, JoinColumn, OneToMany, Unique } from 'typeorm';
import { UsuarioEntity } from "../../usuarios/entities/usuario.entity";
import { PredioEntity } from '../../predios/entities/predio.entity';

@Entity('proyecto')
@Unique(['id_usuario', 'nombre_proyecto'])
export class ProyectoEntity {

    @PrimaryColumn({ name: 'id_proyecto', length: 36 })
    id_proyecto: string;

    @Column({ name: 'nombre_proyecto', length: 120 })
    nombre_proyecto: string;

    @Column({ name: 'ubicacion', length: 150 })
    ubicacion: string;

    @Column({ name: 'descripcion_proyecto', length: 500, nullable: true })
    descripcion_proyecto: string;

    @Column({ name: 'fecha_inicio_proyecto', type: 'date' })
    fecha_inicio_proyecto: string;

    @Column({ name: 'fecha_finalizacion_estimada', type: 'date' })
    fecha_finalizacion_estimada: string;

    @Column({ name: 'id_usuario', length: 128 })
    id_usuario: string;

    @ManyToOne(() => UsuarioEntity, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_usuario' })
    usuario: UsuarioEntity;

    @OneToMany(() => PredioEntity, (predio) => predio.proyecto, { cascade: true })
    predios: PredioEntity[];
}
