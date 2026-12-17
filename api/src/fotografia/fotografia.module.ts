import { Module } from '@nestjs/common';
import { FotografiaService } from './fotografia.service';
import { FotografiaController } from './fotografia.controller';

@Module({
  controllers: [FotografiaController],
  providers: [FotografiaService],
})
export class FotografiaModule {}
