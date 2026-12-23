//antes de escribir este dto se instaló mapped-types, con el objetivo de
// usar partialtypes y picktypes, sin la necesidad de repitir los decoradores del CreateCalicataDto
// por lo que solo nececitamos especificar cuales serán los 4 atributos que necesitamos editar de calicata

import { PartialType, PickType } from '@nestjs/mapped-types';
import { CreateCalicataDto } from './create-calicata.dto';

export class UpdateCalicataDto extends PartialType(
    
    PickType(CreateCalicataDto, [
        'pendiente_tipo',
        'pendiente_valor',
        'cus',
        'profundidad_efectiva'
    ]),
){}