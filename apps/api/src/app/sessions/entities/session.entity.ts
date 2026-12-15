import {
    Column,
    CreateDateColumn,
    Entity,
    Index,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    UpdateDateColumn
} from "typeorm";
import {User} from "../../users/entities/user.entity";


@Entity('sessions')
@Index(['userId','revokedAt'])
export class Session{


    @PrimaryGeneratedColumn('uuid')
    id!:string;

    @Column({type:'uuid'})
    userId!: string;

    @ManyToOne(()=>User,user=>user.sessions,{
        onDelete:'CASCADE',
        nullable: false
    })
    @JoinColumn({name:'userId'})
    user!: User

    @Column({
        type:'varchar',
        length: 64,
        select: false
    })
    refreshTokenHash!: string;


    @Column({type:'timestamp'})
    expiresAt!: Date;

    @Column({
        type:'timestamp',
        nullable: true
    })
    revokedAt!: Date | null;

    @Column({type:'text',nullable:true})
    userAgent!: string | null;

    @Column({ type:'inet', nullable:true})
    ipAddress!: string| null;

    @CreateDateColumn({ type:'timestamp'})
    createdAt!: Date;

    @UpdateDateColumn({ type:'timestamp'})
    updatedAt!: Date;




}
