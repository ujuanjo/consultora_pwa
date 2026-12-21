import { Column, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryColumn, Unique } from "typeorm";   
import { ProyectoEntity } from "../../proyectos/entities/proyecto.entity";
import { CalicataEntity } from "../../calicatas/entities/calicata.entity";

@Entity('predio')
@Unique(['id_proyecto', 'nombre_predio'])
export class PredioEntity {
    @PrimaryColumn({ name: 'id_predio', length: 36 })
    id_predio: string;

    @Column({ name: 'nombre_predio', length: 150 })
    nombre_predio: string;

    @Column({ name: 'fecha_terreno', type: 'date' })
    fecha_terreno: string;

    @Column({ name: 'id_proyecto', length: 36 })
    id_proyecto: string;

    @ManyToOne(() => ProyectoEntity, (proyecto) => proyecto.predios, {onDelete: 'CASCADE'})
    @JoinColumn({ name: 'id_proyecto' })
    proyecto: ProyectoEntity;

    @OneToMany(() => CalicataEntity, (calicata) => calicata.predio, { cascade: true })
    calicatas: CalicataEntity[];
}