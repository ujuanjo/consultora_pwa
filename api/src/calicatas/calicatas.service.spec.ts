import { jest } from '@jest/globals';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

class PrediosServiceMock {
  obtenerPredio = jest.fn();
}

jest.unstable_mockModule('../predios/predios.service', () => ({
  PrediosService: PrediosServiceMock,
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));
jest.unstable_mockModule('./entities/calicata.entity', () => ({
  CalicataEntity: class CalicataEntity {},
}));

const { CalicataEntity } = await import('./entities/calicata.entity');
const { CalicatasService } = await import('./calicatas.service');

describe('CalicatasService', () => {
  let service: InstanceType<typeof CalicatasService>;
  let repository: {
    findOneBy: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };
  let prediosService: InstanceType<typeof PrediosServiceMock>;

  const consultor = {
    id_usuario: 'usuario-1',
    rol: { nombre_rol: 'Consultor' },
  } as any;

  const dto = {
    id_calicata: '11111111-1111-4111-8111-111111111111',
    numero_calicata: 1,
    utm_este: 345678.123,
    utm_norte: 6123456.789,
    huso_geografico: '18S',
    precision_gps: 2.5,
    fecha_hora: '2026-01-10T10:30:00',
    datum: 'SIRGAS-Chile',
    pendiente_tipo: 'Simple',
    pendiente_valor: 12.5,
    cus: 'Bueno',
    profundidad_efectiva: 80,
    id_predio: '22222222-2222-4222-8222-222222222222',
  };

  beforeEach(async () => {
    repository = {
      findOneBy: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
    };
    prediosService = new PrediosServiceMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CalicatasService,
        {
          provide: getRepositoryToken(CalicataEntity),
          useValue: repository,
        },
        {
          provide: PrediosServiceMock,
          useValue: prediosService,
        },
      ],
    }).compile();

    service = module.get(CalicatasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate the predio and create a calicata', async () => {
    const calicata = {
      ...dto,
      utm_este: dto.utm_este.toString(),
      utm_norte: dto.utm_norte.toString(),
      precision_gps: dto.precision_gps.toString(),
      pendiente_valor: dto.pendiente_valor.toString(),
      profundidad_efectiva: dto.profundidad_efectiva.toString(),
    };
    prediosService.obtenerPredio.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(calicata);
    repository.save.mockResolvedValue(calicata);

    await expect(service.crearCalicata(dto as any, consultor)).resolves.toEqual(
      calicata,
    );
    expect(prediosService.obtenerPredio).toHaveBeenCalledWith(
      dto.id_predio,
      consultor,
    );
  });

  it('should return an existing calicata', async () => {
    prediosService.obtenerPredio.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(dto);

    await expect(service.crearCalicata(dto as any, consultor)).resolves.toEqual(
      dto,
    );
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should list calicatas belonging to a predio', async () => {
    prediosService.obtenerPredio.mockResolvedValue({});
    repository.find.mockResolvedValue([dto]);

    await expect(
      service.obtenerCalicatasDelPredio(dto.id_predio, consultor),
    ).resolves.toEqual([dto]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_predio: dto.id_predio },
      order: { numero_calicata: 'asc' },
    });
  });

  it('should throw NotFoundException when a calicata does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerCalicata(dto.id_calicata, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from another project owner', async () => {
    repository.findOne.mockResolvedValue({
      ...dto,
      predio: { proyecto: { id_usuario: 'usuario-2' } },
    });

    await expect(
      service.obtenerCalicata(dto.id_calicata, consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should translate a duplicate database error', async () => {
    prediosService.obtenerPredio.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(
      service.crearCalicata(dto as any, consultor),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
