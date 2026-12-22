import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class ProyectosServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./proyectos.service', () => ({
  ProyectosService: ProyectosServiceMock,
}));

const { ProyectosController } = await import('./proyectos.controller');

describe('ProyectosController', () => {
  let controller: InstanceType<typeof ProyectosController>;
  let service: {
    crearProyecto: jest.Mock;
    obtenerTodos: jest.Mock;
    obtenerProyecto: jest.Mock;
    eliminarProyecto: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      crearProyecto: jest.fn(),
      obtenerTodos: jest.fn(),
      obtenerProyecto: jest.fn(),
      eliminarProyecto: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProyectosController],
      providers: [
        {
          provide: ProyectosServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(ProyectosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate findAll to ProyectosService', async () => {
    const user = { id_usuario: 'usuario-1' };
    service.obtenerTodos.mockResolvedValue([]);

    await expect(controller.findAll({ user })).resolves.toEqual([]);
    expect(service.obtenerTodos).toHaveBeenCalledWith(user);
  });

  it('should delegate findOne to ProyectosService', async () => {
    const user = { id_usuario: 'usuario-1' };
    const proyecto = { id_proyecto: '11111111-1111-4111-8111-111111111111' };
    service.obtenerProyecto.mockResolvedValue(proyecto);

    await expect(
      controller.findOne(proyecto.id_proyecto, { user }),
    ).resolves.toEqual(proyecto);
    expect(service.obtenerProyecto).toHaveBeenCalledWith(
      proyecto.id_proyecto,
      user,
    );
  });
});
