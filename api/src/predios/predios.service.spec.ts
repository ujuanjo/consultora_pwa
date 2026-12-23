import { jest } from '@jest/globals';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

class ProyectosServiceMock {
  obtenerProyecto = jest.fn();
}

jest.unstable_mockModule('../proyectos/proyectos.service', () => ({
  ProyectosService: ProyectosServiceMock,
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));
jest.unstable_mockModule('../proyectos/entities/proyecto.entity', () => ({
  ProyectoEntity: class ProyectoEntity {},
}));
jest.unstable_mockModule('../calicatas/entities/calicata.entity', () => ({
  CalicataEntity: class CalicataEntity {},
}));

const { PredioEntity } = await import('./entities/predio.entity');
const { PrediosService } = await import('./predios.service');

describe('PrediosService', () => {
  let service: InstanceType<typeof PrediosService>;
  let repository: {
    findOneBy: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };
  let proyectosService: InstanceType<typeof ProyectosServiceMock>;

  const consultor = {
    id_usuario: 'usuario-1',
    rol: { nombre_rol: 'Consultor' },
  } as any;

  const dto = {
    id_predio: '11111111-1111-4111-8111-111111111111',
    nombre_predio: 'Predio Norte',
    fecha_terreno: '2026-01-10',
    id_proyecto: '22222222-2222-4222-8222-222222222222',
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
    proyectosService = new ProyectosServiceMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PrediosService,
        {
          provide: getRepositoryToken(PredioEntity),
          useValue: repository,
        },
        {
          provide: ProyectosServiceMock,
          useValue: proyectosService,
        },
      ],
    }).compile();

    service = module.get(PrediosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should validate the project and create a predio', async () => {
    const predio = dto;
    proyectosService.obtenerProyecto.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(predio);
    repository.save.mockResolvedValue(predio);

    await expect(service.crearPredio(dto as any, consultor)).resolves.toEqual(predio);
    expect(proyectosService.obtenerProyecto).toHaveBeenCalledWith(
      dto.id_proyecto,
      consultor,
    );
  });

  it('should return an existing predio', async () => {
    proyectosService.obtenerProyecto.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(dto);

    await expect(service.crearPredio(dto as any, consultor)).resolves.toEqual(dto);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should list predios belonging to a project', async () => {
    proyectosService.obtenerProyecto.mockResolvedValue({});
    repository.find.mockResolvedValue([dto]);

    await expect(
      service.obtenerPrediosDelProyecto(dto.id_proyecto, consultor),
    ).resolves.toEqual([dto]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_proyecto: dto.id_proyecto },
      order: { fecha_terreno: 'DESC' },
    });
  });

  it('should throw NotFoundException when a predio does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerPredio(dto.id_predio, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from another project owner', async () => {
    repository.findOne.mockResolvedValue({
      ...dto,
      proyecto: { id_usuario: 'usuario-2' },
    });

    await expect(
      service.obtenerPredio(dto.id_predio, consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should translate a duplicate database error', async () => {
    proyectosService.obtenerProyecto.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(service.crearPredio(dto as any, consultor)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
