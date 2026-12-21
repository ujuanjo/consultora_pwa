import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { CalicataEntity } from "../../calicatas/entities/calicata.entity";

@Entity('muestra')
export class MuestraEntity {

    @PrimaryColumn({ name: 'id_muestra', length: 36 })
    id_muestra: string;

    @Column({ name: 'tipo_muestra', length: 50 })
    tipo_muestra: string;

    @Column({ name: 'etiqueta_lab', length: 30 })
    etiqueta_lab: string;

    @Column({ name: 'id_calicata', length: 36 })
    id_calicata: string;

    @ManyToOne(() => CalicataEntity, (calicata) => calicata.muestras, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'id_calicata' })
    calicata: CalicataEntity;
    
    

}