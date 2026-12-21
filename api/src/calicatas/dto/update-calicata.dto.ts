import { PartialType } from '@nestjs/mapped-types';
import { CreateCalicataDto } from './create-calicata.dto';

export class UpdateCalicataDto extends PartialType(CreateCalicataDto) {}
