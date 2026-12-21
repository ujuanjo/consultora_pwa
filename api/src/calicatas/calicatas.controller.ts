import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { CalicatasService } from './calicatas.service';
import { CreateCalicataDto } from './dto/create-calicata.dto';
import { UpdateCalicataDto } from './dto/update-calicata.dto';

@Controller('calicatas')
export class CalicatasController {
  constructor(private readonly calicatasService: CalicatasService) {}

  @Post()
  create(@Body() createCalicataDto: CreateCalicataDto) {
    return this.calicatasService.create(createCalicataDto);
  }

  @Get()
  findAll() {
    return this.calicatasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.calicatasService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCalicataDto: UpdateCalicataDto) {
    return this.calicatasService.update(+id, updateCalicataDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.calicatasService.remove(+id);
  }
}
