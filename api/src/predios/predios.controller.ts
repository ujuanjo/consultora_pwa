import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { PrediosService } from './predios.service';
import { CreatePredioDto } from './dto/create-predio.dto';
import { UpdatePredioDto } from './dto/update-predio.dto';

@Controller('predios')
export class PrediosController {
  constructor(private readonly prediosService: PrediosService) {}

  @Post()
  create(@Body() createPredioDto: CreatePredioDto) {
    return this.prediosService.create(createPredioDto);
  }

  @Get()
  findAll() {
    return this.prediosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.prediosService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updatePredioDto: UpdatePredioDto) {
    return this.prediosService.update(+id, updatePredioDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.prediosService.remove(+id);
  }
}
