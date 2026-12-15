import {Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn} from "typeorm";
import {Session} from "../../sessions/entities/session.entity";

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

    @OneToMany(() => Session, (session) => session.user)
    sessions!: Session[];


}
