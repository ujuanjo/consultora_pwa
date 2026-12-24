import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class HorizontesServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./horizontes.service', () => ({
  HorizontesService: HorizontesServiceMock,
}));

const { HorizontesController } = await import('./horizontes.controller');

describe('HorizontesController', () => {
  let controller: InstanceType<typeof HorizontesController>;
  let service: {
    crearHorizonte: jest.Mock;
    obtenerHorizontesDeCalicata: jest.Mock;
    obtenerHorizonte: jest.Mock;
    actualizarHorizonte: jest.Mock;
    eliminarHorizonte: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      crearHorizonte: jest.fn(),
      obtenerHorizontesDeCalicata: jest.fn(),
      obtenerHorizonte: jest.fn(),
      actualizarHorizonte: jest.fn(),
      eliminarHorizonte: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HorizontesController],
      providers: [
        {
          provide: HorizontesServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(HorizontesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate create to HorizontesService', async () => {
    const dto = {
      id_horizonte: '11111111-1111-4111-8111-111111111111',
      numero_horizonte: 1,
      profundidad_desde: 0,
      profundidad_hasta: 20,
      id_calicata: '22222222-2222-4222-8222-222222222222',
    };
    const user = { id_usuario: 'usuario-1' };
    service.crearHorizonte.mockResolvedValue(dto);

    await expect(controller.create(dto as any, { user })).resolves.toEqual(dto);
    expect(service.crearHorizonte).toHaveBeenCalledWith(dto, user);
  });

  it('should delegate findOne to HorizontesService', async () => {
    const user = { id_usuario: 'usuario-1' };
    const horizonte = { id_horizonte: '11111111-1111-4111-8111-111111111111' };
    service.obtenerHorizonte.mockResolvedValue(horizonte);

    await expect(
      controller.findOne(horizonte.id_horizonte, { user }),
    ).resolves.toEqual(horizonte);
    expect(service.obtenerHorizonte).toHaveBeenCalledWith(horizonte.id_horizonte, user);
  });

  it('should delegate update to HorizontesService', async () => {
    const user = { id_usuario: 'usuario-1' };
    const id = '11111111-1111-4111-8111-111111111111';
    const dto = { observaciones: 'Actualizado' };
    service.actualizarHorizonte.mockResolvedValue({ id_horizonte: id, ...dto });

    await expect(controller.update(id, dto as any, { user })).resolves.toEqual({
      id_horizonte: id,
      ...dto,
    });
    expect(service.actualizarHorizonte).toHaveBeenCalledWith(id, dto, user);
  });
});
