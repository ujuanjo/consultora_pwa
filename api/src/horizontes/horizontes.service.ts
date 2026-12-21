import { Injectable } from '@nestjs/common';
import { CreateHorizonteDto } from './dto/create-horizonte.dto';
import { UpdateHorizonteDto } from './dto/update-horizonte.dto';

@Injectable()
export class HorizontesService {
  create(createHorizonteDto: CreateHorizonteDto) {
    return 'This action adds a new horizonte';
  }

  findAll() {
    return `This action returns all horizontes`;
  }

  findOne(id: number) {
    return `This action returns a #${id} horizonte`;
  }

  update(id: number, updateHorizonteDto: UpdateHorizonteDto) {
    return `This action updates a #${id} horizonte`;
  }

  remove(id: number) {
    return `This action removes a #${id} horizonte`;
  }
}
