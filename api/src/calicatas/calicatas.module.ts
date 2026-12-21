import { Module } from '@nestjs/common';
import { CalicatasService } from './calicatas.service';
import { CalicatasController } from './calicatas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalicataEntity } from './entities/calicata.entity';

@Module({
  imports:[TypeOrmModule.forFeature([CalicataEntity])], 
  controllers: [CalicatasController],
  providers: [CalicatasService],
})
export class CalicatasModule {}
