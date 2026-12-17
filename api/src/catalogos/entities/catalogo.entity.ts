import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';


@Entity('catalogo')
export class CatalogoEntity {

    @PrimaryGeneratedColumn({ name:'id_catalogo'})
    id_catalogo : number;

    @Column({length:50})
    criterio : string;

    @Column({length:100})
    valor : string;

    @Column()
    orden : number;
}