import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { HorizontesService } from './horizontes.service';
import { CreateHorizonteDto } from './dto/create-horizonte.dto';
import { UpdateHorizonteDto } from './dto/update-horizonte.dto';

@Controller('horizontes')
export class HorizontesController {
  constructor(private readonly horizontesService: HorizontesService) {}

  @Post()
  create(@Body() createHorizonteDto: CreateHorizonteDto) {
    return this.horizontesService.create(createHorizonteDto);
  }

  @Get()
  findAll() {
    return this.horizontesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.horizontesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateHorizonteDto: UpdateHorizonteDto) {
    return this.horizontesService.update(+id, updateHorizonteDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.horizontesService.remove(+id);
  }
}
