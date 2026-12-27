import { jest } from '@jest/globals';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

jest.unstable_mockModule('../calicatas/entities/calicata.entity', () => ({
  CalicataEntity: class CalicataEntity {},
}));
jest.unstable_mockModule('../predios/entities/predio.entity', () => ({
  PredioEntity: class PredioEntity {},
}));
jest.unstable_mockModule('../proyectos/entities/proyecto.entity', () => ({
  ProyectoEntity: class ProyectoEntity {},
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));

const { CalicataEntity } = await import(
  '../calicatas/entities/calicata.entity'
);
const { PredioEntity } = await import('../predios/entities/predio.entity');
const { ProyectoEntity } = await import(
  '../proyectos/entities/proyecto.entity'
);
const { ReportesService } = await import('./reportes.service');

describe('ReportesService', () => {
  let service: InstanceType<typeof ReportesService>;
  let proyectoRepo: { findOne: jest.Mock };
  let predioRepo: { findOne: jest.Mock };
  let calicataRepo: { findOne: jest.Mock };

  const consultor = {
    id_usuario: 'usuario-1',
    rol: { nombre_rol: 'Consultor' },
  } as any;

  beforeEach(async () => {
    proyectoRepo = { findOne: jest.fn() };
    predioRepo = { findOne: jest.fn() };
    calicataRepo = { findOne: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportesService,
        { provide: getRepositoryToken(ProyectoEntity), useValue: proyectoRepo },
        { provide: getRepositoryToken(PredioEntity), useValue: predioRepo },
        { provide: getRepositoryToken(CalicataEntity), useValue: calicataRepo },
      ],
    }).compile();

    service = module.get(ReportesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should throw NotFoundException when the project does not exist', async () => {
    proyectoRepo.findOne.mockResolvedValue(null);

    await expect(
      service.generarExcelProyecto('proyecto-1', consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from exporting another user project', async () => {
    proyectoRepo.findOne.mockResolvedValue({
      id_proyecto: 'proyecto-1',
      id_usuario: 'usuario-2',
      nombre_proyecto: 'Proyecto',
      predios: [],
    });

    await expect(
      service.generarExcelProyecto('proyecto-1', consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should generate a project Excel buffer', async () => {
    proyectoRepo.findOne.mockResolvedValue({
      id_proyecto: 'proyecto-1',
      id_usuario: 'usuario-1',
      nombre_proyecto: 'Proyecto',
      fecha_inicio_proyecto: '2026-01-01',
      fecha_finalizacion_estimada: '2026-12-31',
      usuario: { nombre_usuario: 'Consultor Uno' },
      predios: [],
    });

    const result = await service.generarExcelProyecto('proyecto-1', consultor);

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should throw NotFoundException when the calicata does not exist', async () => {
    calicataRepo.findOne.mockResolvedValue(null);

    await expect(
      service.generarExcelCalicata('calicata-1', consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should generate a calicata Excel buffer', async () => {
    calicataRepo.findOne.mockResolvedValue({
      id_calicata: 'calicata-1',
      numero_calicata: 1,
      predio: {
        nombre_predio: 'Predio',
        proyecto: {
          id_usuario: 'usuario-1',
          nombre_proyecto: 'Proyecto',
        },
      },
      horizontes: [],
      muestras: [],
      fotografias: [],
    });

    const result = await service.generarExcelCalicata(
      'calicata-1',
      consultor,
    );

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it('should generate a project PDF buffer', async () => {
    proyectoRepo.findOne.mockResolvedValue({
      id_proyecto: 'proyecto-1',
      id_usuario: 'usuario-1',
      nombre_proyecto: 'Proyecto',
      usuario: { nombre_usuario: 'Consultor Uno' },
      predios: [],
    });

    const result = await service.generarPdfProyecto('proyecto-1', consultor);

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.subarray(0, 4).toString()).toBe('%PDF');
  });

  it('should generate a calicata PDF buffer', async () => {
    calicataRepo.findOne.mockResolvedValue({
      id_calicata: 'calicata-1',
      numero_calicata: 1,
      predio: {
        nombre_predio: 'Predio',
        proyecto: {
          id_usuario: 'usuario-1',
          nombre_proyecto: 'Proyecto',
        },
      },
      horizontes: [],
      muestras: [],
      fotografias: [],
    });

    const result = await service.generarPdfCalicata(
      'calicata-1',
      consultor,
    );

    expect(Buffer.isBuffer(result)).toBe(true);
    expect(result.subarray(0, 4).toString()).toBe('%PDF');
  });
});
