import {InjectRepository} from "@nestjs/typeorm";
import {Session} from "./entities/session.entity";
import {Repository} from "typeorm";
import {Injectable} from "@nestjs/common";
import {createHash, randomBytes,timingSafeEqual} from "node:crypto";
import { DataSource  } from "typeorm"
import { UnauthorizedException } from '@nestjs/common';

@Injectable()
export class SessionsService{
    private readonly sessionLifetime = 7 * 24 * 60 * 60 * 1000;


    constructor(
        @InjectRepository(Session)
        private readonly sessionRepository: Repository<Session>,
        private readonly dataSource: DataSource
    ) {
    }

    private parseToken(refreshToken: string) {
        const match = refreshToken.match(
            /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\.([0-9a-f]{64})$/i,
        );

        if (!match) {
            throw new UnauthorizedException('Invalid refresh token');
        }

        return {
            sessionId: match[1],
            token: match[2],
        };
    }



    private hashToken(token:string): string{
        return createHash('sha256').update(token).digest('hex')
    }


    private tokensMatch(
        token: string,
        storedHash: string,
    ): boolean {
        const actualHash = Buffer.from(
            this.hashToken(token),
            'hex',
        );

        const expectedHash = Buffer.from(
            storedHash,
            'hex',
        );

        return (
            actualHash.length === expectedHash.length &&
            timingSafeEqual(actualHash, expectedHash)
        );
    }


    async create(
        userId: string,
        userAgent: string | null = null,
        ipAddress: string | null = null,
    ){
        const token = randomBytes(32).toString('hex')
        const refreshTokenHash = this.hashToken(token)

        const session = this.sessionRepository.create({
            userId,
            refreshTokenHash,
            expiresAt: new Date(Date.now() + this.sessionLifetime),
            revokedAt: null,
            userAgent,
            ipAddress,
        })

        const saved = await this.sessionRepository.save(session)

        return {
            sessionId: saved.id,
            refreshToken: `${saved.id}.${token}`
        }


    }

    async rotate(refreshToken: string){

        const { sessionId,token  } = this.parseToken(refreshToken)

        return this.dataSource.transaction(async manager=>{

            const repository = manager.getRepository(Session);

            const session = await repository.createQueryBuilder('session').addSelect('session.refreshTokenHash').where('session.id = :sessionId',{
                sessionId
            }).setLock('pessimistic_write').getOne();

            if(!session || session.revokedAt || session.expiresAt <= new Date())
            {
                throw new UnauthorizedException('Invalid session')
            }

            if(!this.tokensMatch(token,session.refreshTokenHash)){
                throw new UnauthorizedException('Invalid refresh token')
            }

            const newToken = randomBytes(32).toString('hex')

            session.refreshTokenHash = this.hashToken(newToken)
            await repository.save(session)

            return {
                userId: session.userId,
                sessionId: session.id,
                refreshToken: `${session.id}.${newToken}`,
                expiresAt: session.expiresAt
            }

        })


    }



}
