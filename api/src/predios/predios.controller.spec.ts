import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class PrediosServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./predios.service', () => ({
  PrediosService: PrediosServiceMock,
}));

const { PrediosController } = await import('./predios.controller');

describe('PrediosController', () => {
  let controller: InstanceType<typeof PrediosController>;
  let service: {
    crearPredio: jest.Mock;
    obtenerPrediosDelProyecto: jest.Mock;
    obtenerPredio: jest.Mock;
    eliminarPredio: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      crearPredio: jest.fn(),
      obtenerPrediosDelProyecto: jest.fn(),
      obtenerPredio: jest.fn(),
      eliminarPredio: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PrediosController],
      providers: [
        {
          provide: PrediosServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(PrediosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate create to PrediosService', async () => {
    const dto = {
      id_predio: '11111111-1111-4111-8111-111111111111',
      nombre_predio: 'Predio Norte',
      fecha_terreno: '2026-01-10',
      id_proyecto: '22222222-2222-4222-8222-222222222222',
    };
    const user = { id_usuario: 'usuario-1' };
    service.crearPredio.mockResolvedValue(dto);

    await expect(controller.create(dto, { user })).resolves.toEqual(dto);
    expect(service.crearPredio).toHaveBeenCalledWith(dto, user);
  });

  it('should delegate findAllByProyect to PrediosService', async () => {
    const user = { id_usuario: 'usuario-1' };
    const idProyecto = '22222222-2222-4222-8222-222222222222';
    service.obtenerPrediosDelProyecto.mockResolvedValue([]);

    await expect(
      controller.findAllByProyect(idProyecto, { user }),
    ).resolves.toEqual([]);
    expect(service.obtenerPrediosDelProyecto).toHaveBeenCalledWith(
      idProyecto,
      user,
    );
  });
});
