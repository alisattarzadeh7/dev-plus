import {Injectable, UnauthorizedException} from '@nestjs/common';
import {UsersService} from "../users/users.service";
import {JwtService} from "@nestjs/jwt";
import {CreateUserDto} from "../users/dto/create-user.dto";
import {LoginDto} from "./dto/login.dto";
import {JwtPayload} from "./types/jwt-payload.type";
import {verify} from "argon2";

@Injectable()
export class AuthService {

    constructor(
        private readonly usersService:UsersService,
        private readonly jwtService: JwtService
    ) {
    }


    async register(dto: CreateUserDto){
        return this.usersService.create(dto)
    }

    async login(dto: LoginDto){

        const user = await this.usersService.findByEmailForAuth(dto.email)

        if(!user){
            throw new UnauthorizedException('Invalid credentials')
        }

        const isPasswordValid = await verify(
            user.passwordHash,
            dto.password
        )

        if(!isPasswordValid){
            throw new UnauthorizedException('Invalid credentials')
        }

        const payload: JwtPayload = {
            sub: user.id
        }

        return {
            accessToken: await this.jwtService.signAsync(payload)
        }


    }


}
