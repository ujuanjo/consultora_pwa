import { Controller } from '@nestjs/common';
import { FotografiaService } from './fotografia.service';

@Controller('fotografia')
export class FotografiaController {
  constructor(private readonly fotografiaService: FotografiaService) {}
}
