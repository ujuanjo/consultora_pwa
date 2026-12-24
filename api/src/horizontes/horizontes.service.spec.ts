import { jest } from '@jest/globals';
import { BadRequestException, ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

class CalicatasServiceMock {
  obtenerCalicata = jest.fn();
}

jest.unstable_mockModule('../calicatas/calicatas.service', () => ({
  CalicatasService: CalicatasServiceMock,
}));
jest.unstable_mockModule('./entities/horizonte.entity', () => ({
  HorizonteEntity: class HorizonteEntity {},
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));

const { HorizonteEntity } = await import('./entities/horizonte.entity');
const { HorizontesService } = await import('./horizontes.service');

describe('HorizontesService', () => {
  let service: InstanceType<typeof HorizontesService>;
  let repository: {
    findOneBy: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };
  let calicatasService: InstanceType<typeof CalicatasServiceMock>;

  const consultor = {
    id_usuario: 'usuario-1',
    rol: { nombre_rol: 'Consultor' },
  } as any;

  const dto = {
    id_horizonte: '11111111-1111-4111-8111-111111111111',
    numero_horizonte: 1,
    profundidad_desde: 0,
    profundidad_hasta: 20,
    id_calicata: '22222222-2222-4222-8222-222222222222',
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
    calicatasService = new CalicatasServiceMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HorizontesService,
        {
          provide: getRepositoryToken(HorizonteEntity),
          useValue: repository,
        },
        {
          provide: CalicatasServiceMock,
          useValue: calicatasService,
        },
      ],
    }).compile();

    service = module.get(HorizontesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate the calicata and create a horizonte', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockResolvedValue(dto);

    await expect(service.crearHorizonte(dto as any, consultor)).resolves.toEqual(dto);
    expect(calicatasService.obtenerCalicata).toHaveBeenCalledWith(dto.id_calicata, consultor);
  });

  it('should reject invalid depth intervals', async () => {
    await expect(
      service.crearHorizonte({ ...dto, profundidad_desde: 20 } as any, consultor),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('should return an existing horizonte', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(dto);

    await expect(service.crearHorizonte(dto as any, consultor)).resolves.toEqual(dto);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should list horizontes belonging to a calicata', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.find.mockResolvedValue([dto]);

    await expect(
      service.obtenerHorizontesDeCalicata(dto.id_calicata, consultor),
    ).resolves.toEqual([dto]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_calicata: dto.id_calicata },
      order: { numero_horizonte: 'asc' },
    });
  });

  it('should throw NotFoundException when a horizonte does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerHorizonte(dto.id_horizonte, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from another project owner', async () => {
    repository.findOne.mockResolvedValue({
      ...dto,
      calicata: { predio: { proyecto: { id_usuario: 'usuario-2' } } },
    });

    await expect(
      service.obtenerHorizonte(dto.id_horizonte, consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should translate a duplicate database error', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(
      service.crearHorizonte(dto as any, consultor),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});
