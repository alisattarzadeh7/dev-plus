import { DataSourceOptions } from 'typeorm';
import { User } from '../users/entities/user.entity';

export function getDatabaseConfig(
    url: string,
): DataSourceOptions {
    return {
        type: 'postgres',
        url,
        entities: [User],
        synchronize: false,
        logging: false,
    };
}
