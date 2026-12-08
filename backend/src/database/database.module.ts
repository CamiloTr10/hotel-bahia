import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseOptions } from './data-source.js';

@Module({
  imports: [TypeOrmModule.forRootAsync({ useFactory: databaseOptions })],
})
export class DatabaseModule {}
