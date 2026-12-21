import { Injectable } from '@nestjs/common';
import { CreateCalicataDto } from './dto/create-calicata.dto';
import { UpdateCalicataDto } from './dto/update-calicata.dto';

@Injectable()
export class CalicatasService {
  create(createCalicataDto: CreateCalicataDto) {
    return 'This action adds a new calicata';
  }

  findAll() {
    return `This action returns all calicatas`;
  }

  findOne(id: number) {
    return `This action returns a #${id} calicata`;
  }

  update(id: number, updateCalicataDto: UpdateCalicataDto) {
    return `This action updates a #${id} calicata`;
  }

  remove(id: number) {
    return `This action removes a #${id} calicata`;
  }
}
