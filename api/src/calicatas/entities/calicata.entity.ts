import {  Entity, PrimaryColumn, Unique, Column, ManyToOne, JoinColumn, OneToMany, } from 'typeorm';
import { PredioEntity } from '../../predios/entities/predio.entity';
import { HorizonteEntity } from '../../horizontes/entities/horizonte.entity';
import { MuestraEntity } from '../../muestras/entities/muestra.entity';
import { FotografiaEntity } from '../../fotografias/entities/fotografia.entity';


@Entity('calicata')
@Unique('uq_predio_numero_calicata', ['id_predio', 'numero_calicata'])
export class CalicataEntity {
    @PrimaryColumn({ name: 'id_calicata', length: 36 })
    id_calicata: string;

    @Column({ name: 'numero_calicata', type: 'integer' })
    numero_calicata: number;

    @Column({ name: 'utm_este', type: 'numeric', precision: 12, scale: 3 })
    utm_este: string;

    @Column({ name: 'utm_norte', type: 'numeric', precision: 12, scale: 3 })
    utm_norte: string;

    @Column({ name: 'huso_geografico', length: 10 })
    huso_geografico: string;

    @Column({ name: 'precision_gps', type: 'numeric', precision: 8, scale: 2 })
    precision_gps: string;

    @Column({ name: 'fecha_hora', type: 'timestamp' })
    fecha_hora: Date;

    @Column({ name: 'datum', length: 50 })
    datum: string;

    @Column({ name: 'pendiente_tipo', length: 50, nullable: true })
    pendiente_tipo: string;

    @Column({ name: 'pendiente_valor', type: 'numeric', precision: 8, scale: 2, nullable: true})
    pendiente_valor: string;

    @Column({ name: 'cus', length: 10, nullable: true })
    cus: string;

    @Column({name: 'profundidad_efectiva', type: 'numeric', precision: 8,scale: 2, nullable: true, })
    profundidad_efectiva: string;

    @Column({ name: 'id_predio', length: 36 })
    id_predio: string;

    @ManyToOne(() => PredioEntity, (predio) => predio.calicatas, {onDelete: 'CASCADE'})
    @JoinColumn({ name: 'id_predio' })
    predio: PredioEntity;

    @OneToMany(() => HorizonteEntity, (horizonte) => horizonte.calicata, { cascade: true })
    horizontes: HorizonteEntity[];

    @OneToMany(() => MuestraEntity, (muestra) => muestra.calicata, {cascade: true})
    muestras: MuestraEntity[];

    @OneToMany(() => FotografiaEntity, (fotografia) => fotografia.calicata, {cascade: true})
    fotografias: FotografiaEntity[];
}
