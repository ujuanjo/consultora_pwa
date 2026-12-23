import { Module } from '@nestjs/common';
import { CalicatasService } from './calicatas.service';
import { CalicatasController } from './calicatas.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalicataEntity } from './entities/calicata.entity';
import { PrediosModule } from '../predios/predios.module';
import { PrediosService } from '../predios/predios.service';

@Module({
	imports:[TypeOrmModule.forFeature([CalicataEntity]), PrediosModule], 
	controllers: [CalicatasController],
	providers: [CalicatasService],
	exports: [CalicatasService]
})
export class CalicatasModule {}
