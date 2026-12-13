import {Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards} from '@nestjs/common';
import {AuthService} from "./auth.service";
import {UsersService} from "../users/users.service";
import {CreateUserDto} from "../users/dto/create-user.dto";
import {LoginDto} from "./dto/login.dto";
import {JwtAuthGuard} from "./guards/jwt-auth.guard";
import {AuthenticatedUser, CurrentUser} from "./decorators/current-user.decorator";

@Controller('auth')
export class AuthController {

    constructor(
        private readonly authService: AuthService,
        private readonly usersService: UsersService
    ) {
    }

    @Post('register')
    register(@Body() dto: CreateUserDto)
    {
        return this.authService.register(dto)
    }


    @Post('login')
    @HttpCode(HttpStatus.OK)
    login(@Body() dto: LoginDto)
    {
        return this.authService.login(dto)
    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    getMe(@CurrentUser() user: AuthenticatedUser)
    {
        return this.usersService.findOne(user.id)
    }
}
