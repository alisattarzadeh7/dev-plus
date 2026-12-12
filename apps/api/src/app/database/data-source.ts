import 'reflect-metadata';
import { config } from 'dotenv';

config();

import { DataSource } from 'typeorm';
import { join } from 'node:path';
import { getDatabaseConfig } from './database.config';

const url = process.env.DATABASE_URL;

if (!url) {
    throw new Error('DATABASE_URL is not defined');
}

export default new DataSource({
    ...getDatabaseConfig(url),
    migrations: [
        join(__dirname, 'migrations/*{.ts,.js}'),
    ],
    migrationsTableName: 'migrations',
});
