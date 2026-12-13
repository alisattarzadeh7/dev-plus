import {Injectable} from "@nestjs/common";
import {PassportStrategy} from "@nestjs/passport";
import {ExtractJwt, Strategy} from "passport-jwt";
import {ConfigService} from "@nestjs/config";
import {JwtPayload} from "../types/jwt-payload.type";


@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
    constructor(config: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration:false,
            secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
            algorithms: ['HS256']
        });
    }

    validate(payload: JwtPayload)
    {
        return {
            id: payload.sub
        }
    }

}
