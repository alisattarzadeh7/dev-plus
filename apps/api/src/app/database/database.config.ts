import { DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';
import {Session} from "../sessions/entities/session.entity";

export function getDatabaseConfig(
    url: string,
): DataSourceOptions {
    return {
        type: 'postgres',
        url,
        entities: [User,Session],
        synchronize: false,
        logging: false,
    };
}
