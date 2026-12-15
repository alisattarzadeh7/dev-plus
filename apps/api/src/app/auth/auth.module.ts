import { Module } from '@nestjs/common';
import {UsersModule} from "../users/users.module";
import {PassportModule} from "@nestjs/passport";
import {JwtModule} from "@nestjs/jwt";
import {ConfigModule, ConfigService} from "@nestjs/config";
import {AuthService} from "./auth.service";
import { AuthController } from './auth.controller';
import {JwtStrategy} from "./strategies/jwt.strategy";
import { SessionsModule } from "../sessions/sessions.module"


@Module({
    imports:[
        UsersModule,
        SessionsModule,
        PassportModule,
        JwtModule.registerAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
                signOptions:{
                    expiresIn: '15m',
                    algorithm:'HS256'
                }
            })
        })
    ],
    providers: [ AuthService, JwtStrategy],
    controllers: [AuthController]
})
export class AuthModule {}
