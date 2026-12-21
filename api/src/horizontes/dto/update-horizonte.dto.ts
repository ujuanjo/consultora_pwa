import { PartialType } from '@nestjs/mapped-types';
import { CreateHorizonteDto } from './create-horizonte.dto';

export class UpdateHorizonteDto extends PartialType(CreateHorizonteDto) {}
