import { jest } from '@jest/globals';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

class CalicatasServiceMock {
  obtenerCalicata = jest.fn();
}

jest.unstable_mockModule('../calicatas/calicatas.service', () => ({
  CalicatasService: CalicatasServiceMock,
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));
jest.unstable_mockModule('./entities/muestra.entity', () => ({
  MuestraEntity: class MuestraEntity {},
}));

const { MuestraEntity } = await import('./entities/muestra.entity');
const { MuestrasService } = await import('./muestras.service');

describe('MuestrasService', () => {
  let service: InstanceType<typeof MuestrasService>;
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
    id_muestra: '11111111-1111-4111-8111-111111111111',
    tipo_muestra: 'Alterada',
    etiqueta_lab: 'M-01',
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
        MuestrasService,
        {
          provide: getRepositoryToken(MuestraEntity),
          useValue: repository,
        },
        {
          provide: CalicatasServiceMock,
          useValue: calicatasService,
        },
      ],
    }).compile();

    service = module.get(MuestrasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate the calicata and create a muestra', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockResolvedValue(dto);

    await expect(service.crearMuestra(dto as any, consultor)).resolves.toEqual(dto);
    expect(calicatasService.obtenerCalicata).toHaveBeenCalledWith(
      dto.id_calicata,
      consultor,
    );
    expect(repository.save).toHaveBeenCalledWith(dto);
  });

  it('should return an existing muestra', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(dto);

    await expect(service.crearMuestra(dto as any, consultor)).resolves.toEqual(dto);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should list muestras belonging to a calicata', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.find.mockResolvedValue([dto]);

    await expect(
      service.obtenerMuestrasCalicata(dto.id_calicata, consultor),
    ).resolves.toEqual([dto]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_calicata: dto.id_calicata },
      order: { etiqueta_lab: 'ASC' },
    });
  });

  it('should throw NotFoundException when a muestra does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerMuestra(dto.id_muestra, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from another project owner', async () => {
    repository.findOne.mockResolvedValue({
      ...dto,
      calicata: { predio: { proyecto: { id_usuario: 'usuario-2' } } },
    });

    await expect(
      service.obtenerMuestra(dto.id_muestra, consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should remove an accessible muestra', async () => {
    const muestra = {
      ...dto,
      calicata: { predio: { proyecto: { id_usuario: consultor.id_usuario } } },
    };
    repository.findOne.mockResolvedValue(muestra);
    repository.remove.mockResolvedValue(muestra);

    await expect(service.eliminarMuestra(dto.id_muestra, consultor)).resolves.toEqual({
      message: 'muestra eliminada correctamente',
    });
    expect(repository.remove).toHaveBeenCalledWith(muestra);
  });
});
