import {Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn} from "typeorm";

@Entity('users')
export class User{

    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({unique:true})
    email!: string;

    @Column({length:100})
    name!: string;

    @Column({select:false})
    passwordHash!:string

    @CreateDateColumn({type:'timestamp'})
    createdAt!: Date;

    @UpdateDateColumn({ type:'timestamp'})
    updatedAt!: Date;


}
