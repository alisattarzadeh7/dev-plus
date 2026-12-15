import {Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards} from '@nestjs/common';
import {AuthService} from "./auth.service";
import {UsersService} from "../users/users.service";
import {CreateUserDto} from "../users/dto/create-user.dto";
import {LoginDto} from "./dto/login.dto";
import {JwtAuthGuard} from "./guards/jwt-auth.guard";
import {AuthenticatedUser, CurrentUser} from "./decorators/current-user.decorator";
import type {
    Request,
    Response,
    CookieOptions,
} from 'express';

@Controller('auth')
export class AuthController {

    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService
    ) {
    }

    private readonly cookieOptions: CookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/api/auth',
    };

    @Post('register')
    register(@Body() dto: CreateUserDto)
    {
        return this.authService.register(dto)
    }


    @Post('login')
    @HttpCode(HttpStatus.OK)
    async login(
        @Body() dto: LoginDto,
        @Req() request: Request,
        @Res({ passthrough: true }) response: Response
    )
    {
        const result = await this.authService.login(dto,request.get('user-agent')  ?? null, request.ip ?? null)
        response.cookie(
            'refreshToken',
            result.refreshToken,
            {
                ...this.cookieOptions,
                maxAge: 7 * 24 * 60 * 60 * 1000,
            },
        );

        return {
            accessToken: result.accessToken,
        };
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMe(@CurrentUser() user: AuthenticatedUser)
    {
        return this.usersService.findOne(user.id)
    }
}
