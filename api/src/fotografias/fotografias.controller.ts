import { Controller } from '@nestjs/common';
import { FotografiasService } from './fotografias.service';

@Controller('fotografias')
export class FotografiasController {
  constructor(private readonly fotografiasService: FotografiasService) {}
}
