import { Controller, Get, Param, ParseUUIDPipe, Req, Res, UseGuards } from '@nestjs/common';
import { ReportesService } from './reportes.service';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import type { Response } from 'express';

@Controller('reportes')
@UseGuards(FirebaseAuthGuard, RolesGuard)
@Roles('Consultor', 'Revisor')
export class ReportesController {
    constructor(private readonly reportesService: ReportesService) { }
    
    @Get('proyecto/:id/excel')
    async excelProyecto(@Param('id', ParseUUIDPipe) id: string, @Req() req: any, @Res() res: Response) {
      const buffer = await this.reportesService.generarExcelProyecto(id, req.user);
      res.set({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="proyecto_${id}.xlsx"`,
      });
      res.send(buffer);
    }

    @Get('proyecto/:id/pdf')
    async pdfProyecto(
      @Param('id', ParseUUIDPipe) id: string, @Req() req: any, @Res() res: Response) {
      const buffer = await this.reportesService.generarPdfProyecto(id, req.user);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="proyecto_${id}.pdf"`,
      });
      res.send(buffer);
    }

    @Get('calicata/:id/excel')
    async excelCalicata(
      @Param('id', ParseUUIDPipe) id: string, @Req() req: any, @Res() res: Response ) {
      const buffer = await this.reportesService.generarExcelCalicata(id, req.user);
      res.set({
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="calicata_${id}.xlsx"`,
      });
      res.send(buffer);
    }

    @Get('calicata/:id/pdf')
    async pdfCalicata(
      @Param('id', ParseUUIDPipe) id: string, @Req() req: any, @Res() res: Response,
    ) {
      const buffer = await this.reportesService.generarPdfCalicata(id, req.user);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="calicata_${id}.pdf"`,
      });
      res.send(buffer);
    }
}

