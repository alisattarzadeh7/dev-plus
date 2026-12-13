import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from "@nestjs/typeorm";
import {User} from "./entities/user.entity";
import {QueryFailedError, Repository} from "typeorm";
import {CreateUserDto} from "./dto/create-user.dto";
import {UserResponseDto} from "./dto/user-response.dto";
import { argon2id, hash} from "argon2";

@Injectable()
export class UsersService {

    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>
    ) {
    }

    async create(
        dto: CreateUserDto
    ): Promise<UserResponseDto> {
        const passwordHash = await hash(dto.password,{
            type: argon2id
        })


        const user = this.userRepository.create({
            email: dto.email.trim().toLowerCase(),
            name: dto.name,
            passwordHash

        })

        try{
            const savedUser = await this.userRepository.save(user);
            return this.toResponse(savedUser)
        }catch (error) {
            if(error instanceof QueryFailedError && error.driverError?.code === '23505'){
                throw new ConflictException('Email already exists')
            }
            throw error;
        }


    }

    async findAll(): Promise<Array<UserResponseDto>>{
        const users = await this.userRepository.find({
            order:{
                createdAt: 'DESC'
            },
            take: 20
        })

        return users.map(user=>this.toResponse(user))

    }

    async findOne(id: string): Promise<UserResponseDto>
    {
        const user = await this.userRepository.findOneBy({id})

        if(!user){
            throw new NotFoundException('User not found')
        }
        return this.toResponse(user)
    }

    private toResponse(user:User): UserResponseDto {
        return {
            id: user.id,
            email: user.email,
            name: user.name,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
        }
    }


    async findByEmailForAuth(email:string) : Promise<User | null> {
        return this.userRepository.createQueryBuilder('user').addSelect('user.passwordHash').where('user.email = :email',{
            email:email.trim().toLowerCase()
        }).getOne();
    }


}
