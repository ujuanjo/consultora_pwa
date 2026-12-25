import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, Unique } from "typeorm";
import { CalicataEntity } from "../../calicatas/entities/calicata.entity";

@Entity('fotografia')
@Unique('uq_calicata_numero_foto', ['id_calicata', 'numero_foto'])
export class FotografiaEntity {
    @PrimaryColumn({ name: 'id_foto', length: 36 })
    id_foto: string;

    @Column({ name: 'numero_foto', type: 'integer' })
    numero_foto: number;

    @Column({ name: 'url_foto', length: 500 })
    url_foto: string;

    @Column({ name: 'descripcion_foto', length: 255, nullable:true })
    descripcion_foto: string;

    @Column({ name: 'id_calicata', length: 36 })
    id_calicata: string;

    @ManyToOne(() => CalicataEntity, (calicata) => calicata.fotografias, {onDelete: 'CASCADE'})
    @JoinColumn({ name: 'id_calicata' })
    calicata: CalicataEntity;
}