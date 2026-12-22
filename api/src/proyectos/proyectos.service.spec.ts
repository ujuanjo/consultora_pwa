import { jest } from '@jest/globals';
import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));
jest.unstable_mockModule('../predios/entities/predio.entity', () => ({
  PredioEntity: class PredioEntity {},
}));

const { ProyectoEntity } = await import('./entities/proyecto.entity');
const { ProyectosService } = await import('./proyectos.service');

describe('ProyectosService', () => {
  let service: InstanceType<typeof ProyectosService>;
  let repository: {
    findOneBy: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    find: jest.Mock;
    findOne: jest.Mock;
    remove: jest.Mock;
  };

  const consultor = {
    id_usuario: 'usuario-1',
    rol: { nombre_rol: 'Consultor' },
  } as any;

  const dto = {
    id_proyecto: '11111111-1111-4111-8111-111111111111',
    nombre_proyecto: 'Proyecto de suelo',
    ubicacion: 'Temuco',
    descripcion_proyecto: 'Caracterización de suelos',
    fecha_inicio_proyecto: '2026-01-01',
    fecha_finalizacion_estimada: '2026-12-31',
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

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProyectosService,
        {
          provide: getRepositoryToken(ProyectoEntity),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get(ProyectosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should create a project and assign the authenticated user', async () => {
    const proyecto = { ...dto, id_usuario: consultor.id_usuario };
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(proyecto);
    repository.save.mockResolvedValue(proyecto);

    await expect(service.crearProyecto(dto, consultor)).resolves.toEqual(proyecto);
    expect(repository.create).toHaveBeenCalledWith({
      ...dto,
      id_usuario: consultor.id_usuario,
    });
  });

  it('should return an existing project belonging to the same user', async () => {
    const proyecto = { ...dto, id_usuario: consultor.id_usuario };
    repository.findOneBy.mockResolvedValue(proyecto);

    await expect(service.crearProyecto(dto, consultor)).resolves.toEqual(proyecto);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should forbid access to an existing project belonging to another user', async () => {
    repository.findOneBy.mockResolvedValue({
      ...dto,
      id_usuario: 'usuario-2',
    });

    await expect(service.crearProyecto(dto, consultor)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('should filter projects for a Consultor and include all projects for a Revisor', () => {
    repository.find.mockResolvedValue([]);

    service.obtenerTodos(consultor);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_usuario: consultor.id_usuario },
      relations: {},
      order: { fecha_inicio_proyecto: 'DESC' },
    });

    repository.find.mockClear();
    service.obtenerTodos({
      id_usuario: 'revisor-1',
      rol: { nombre_rol: 'Revisor' },
    } as any);
    expect(repository.find).toHaveBeenCalledWith({
      where: {},
      relations: { usuario: true },
      order: { fecha_inicio_proyecto: 'DESC' },
    });
  });

  it('should throw NotFoundException when a project does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerProyecto(dto.id_proyecto, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should translate a duplicate database error', async () => {
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(dto);
    repository.save.mockRejectedValue({ code: '23505' });

    await expect(service.crearProyecto(dto, consultor)).rejects.toBeInstanceOf(
      ConflictException,
    );
  });
});
