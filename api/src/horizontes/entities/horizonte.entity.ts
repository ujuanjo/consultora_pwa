import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from "typeorm";
import { CalicataEntity } from "../../calicatas/entities/calicata.entity";

@Entity('horizonte')
@Unique('uq_calicata_numero_horizonte', ['id_calicata', 'numero_horizonte'])
export class HorizonteEntity {

    @PrimaryColumn({ name: 'id_horizonte', length: 36 })
    id_horizonte: string;

    @Column({ name: 'numero_horizonte', type: 'integer' })
    numero_horizonte: number;

    @Column({ name: 'profundidad_desde', type: 'integer' })
    profundidad_desde: number;    
        
    @Column({ name: 'profundidad_hasta', type: 'integer' })
    profundidad_hasta: number;
    
    @Column({ name: 'color', length: 50, nullable: true})
    color: string;
    
    @Column({ name: 'limites_claridad', length: 50, nullable:true })
    limites_claridad: string;
        
    @Column({ name: 'limites_forma', length: 50, nullable:true })
    limites_forma: string;
    
    @Column({ name: 'poros_tipo', length:50, nullable: true})
    poros_tipo: string;

    @Column({ name: 'poros_abundancia', length: 50, nullable:true})
    poros_abundancia: string;

    @Column({ name: 'raices_cantidad', length: 50, nullable: true })
    raices_cantidad: string;

    @Column({ name: 'raices_tamanio', length: 50, nullable:true })
    raices_tamanio: string;

    @Column({ name: 'estructura_tipo', length: 50, nullable:true })
    estructura_tipo: string;

    @Column({ name: 'estructura_clase', length: 50, nullable:true })
    estructura_clase: string;

    @Column({ name: 'estructura_grado', length: 50, nullable:true })
    estructura_grado: string;

    @Column({ name: 'consis_seco', length: 50, nullable:true})
    consis_seco: string;

    @Column({ name: 'consis_humedo', length: 50, nullable:true })
    consis_humedo: string;

    @Column({ name: 'consis_mojado_plast', length: 50, nullable:true })
    consis_mojado_plast: string;

    @Column({ name: 'consis_mojado_adhe', length: 50, nullable:true})
    consis_mojado_adhe: string;

    @Column({ name: 'textura', length: 50, nullable:true })
    textura: string;

    @Column({ name: 'moteados_presencia', length: 50, nullable: true })
    moteados_presencia: string;

    @Column({ name: 'moteados_cantidad', length: 50, nullable:true })
    moteados_cantidad: string;

    @Column({ name: 'moteados_tamanio', length: 50, nullable:true })
    moteados_tamanio: string;

    @Column({ name: 'moteados_color', length: 50, nullable:true })
    moteados_color: string;

    @Column({ name: 'concreciones_presencia', length: 50, nullable: true})
    concreciones_presencia: string;

    @Column({ name: 'concreciones_cantidad', length: 50, nullable:true })
    concreciones_cantidad: string

    @Column({ name: 'concreciones_tamanio', length: 50 , nullable:true})
    concreciones_tamanio: string;

    @Column({ name: 'observaciones', length: 500, nullable:true })
    observaciones: string;

    @Column({ name: 'id_calicata', length: 36 })
    id_calicata: string;

    @ManyToOne(() => CalicataEntity, (calicata) => calicata.horizontes, {onDelete: 'CASCADE'})
    @JoinColumn({ name: 'id_calicata' })
    calicata: CalicataEntity;


}