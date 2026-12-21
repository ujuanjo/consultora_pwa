import { Controller } from '@nestjs/common';
import { MuestrasService } from './muestras.service';

@Controller('muestras')
export class MuestrasController {
  constructor(private readonly muestrasService: MuestrasService) {}
}
