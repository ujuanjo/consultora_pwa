import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateHorizonteDto } from './create-horizonte.dto';

export class UpdateHorizonteDto extends PartialType(
    //atributos que permanecerán invariables si edito horizonte
    OmitType(CreateHorizonteDto, [
        'id_horizonte',
        'numero_horizonte',
        'id_calicata'])
) { }
