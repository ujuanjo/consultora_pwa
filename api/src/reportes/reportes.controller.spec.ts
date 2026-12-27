import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class ReportesServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./reportes.service', () => ({
  ReportesService: ReportesServiceMock,
}));

const { ReportesController } = await import('./reportes.controller');

describe('ReportesController', () => {
  let controller: InstanceType<typeof ReportesController>;
  let service: {
    generarExcelProyecto: jest.Mock;
    generarPdfProyecto: jest.Mock;
    generarExcelCalicata: jest.Mock;
    generarPdfCalicata: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      generarExcelProyecto: jest.fn(),
      generarPdfProyecto: jest.fn(),
      generarExcelCalicata: jest.fn(),
      generarPdfCalicata: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportesController],
      providers: [
        {
          provide: ReportesServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(ReportesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should generate and send a project Excel report', async () => {
    const id = '11111111-1111-4111-8111-111111111111';
    const buffer = Buffer.from('excel');
    const req = { user: { id_usuario: 'usuario-1' } };
    const res = { set: jest.fn(), send: jest.fn() };
    service.generarExcelProyecto.mockResolvedValue(buffer);

    await controller.excelProyecto(id, req as any, res as any);

    expect(service.generarExcelProyecto).toHaveBeenCalledWith(id, req.user);
    expect(res.set).toHaveBeenCalledWith({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="proyecto_${id}.xlsx"`,
    });
    expect(res.send).toHaveBeenCalledWith(buffer);
  });

  it('should generate and send a project PDF report', async () => {
    const id = '11111111-1111-4111-8111-111111111111';
    const buffer = Buffer.from('pdf');
    const req = { user: { id_usuario: 'usuario-1' } };
    const res = { set: jest.fn(), send: jest.fn() };
    service.generarPdfProyecto.mockResolvedValue(buffer);

    await controller.pdfProyecto(id, req as any, res as any);

    expect(service.generarPdfProyecto).toHaveBeenCalledWith(id, req.user);
    expect(res.set).toHaveBeenCalledWith({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="proyecto_${id}.pdf"`,
    });
    expect(res.send).toHaveBeenCalledWith(buffer);
  });

  it('should generate and send a calicata Excel report', async () => {
    const id = '22222222-2222-4222-8222-222222222222';
    const buffer = Buffer.from('excel');
    const req = { user: { id_usuario: 'usuario-1' } };
    const res = { set: jest.fn(), send: jest.fn() };
    service.generarExcelCalicata.mockResolvedValue(buffer);

    await controller.excelCalicata(id, req as any, res as any);

    expect(service.generarExcelCalicata).toHaveBeenCalledWith(id, req.user);
    expect(res.set).toHaveBeenCalledWith({
      'Content-Type':
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="calicata_${id}.xlsx"`,
    });
    expect(res.send).toHaveBeenCalledWith(buffer);
  });

  it('should generate and send a calicata PDF report', async () => {
    const id = '22222222-2222-4222-8222-222222222222';
    const buffer = Buffer.from('pdf');
    const req = { user: { id_usuario: 'usuario-1' } };
    const res = { set: jest.fn(), send: jest.fn() };
    service.generarPdfCalicata.mockResolvedValue(buffer);

    await controller.pdfCalicata(id, req as any, res as any);

    expect(service.generarPdfCalicata).toHaveBeenCalledWith(id, req.user);
    expect(res.set).toHaveBeenCalledWith({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="calicata_${id}.pdf"`,
    });
    expect(res.send).toHaveBeenCalledWith(buffer);
  });
});
