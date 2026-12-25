import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class MuestrasServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./muestras.service', () => ({
  MuestrasService: MuestrasServiceMock,
}));

const { MuestrasController } = await import('./muestras.controller');

describe('MuestrasController', () => {
  let controller: InstanceType<typeof MuestrasController>;
  let service: {
    crearMuestra: jest.Mock;
    obtenerMuestrasCalicata: jest.Mock;
    obtenerMuestra: jest.Mock;
    eliminarMuestra: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      crearMuestra: jest.fn(),
      obtenerMuestrasCalicata: jest.fn(),
      obtenerMuestra: jest.fn(),
      eliminarMuestra: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MuestrasController],
      providers: [
        {
          provide: MuestrasServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(MuestrasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate create to MuestrasService', async () => {
    const dto = {
      id_muestra: '11111111-1111-4111-8111-111111111111',
      tipo_muestra: 'Alterada',
      etiqueta_lab: 'M-01',
      id_calicata: '22222222-2222-4222-8222-222222222222',
    };
    const req = { user: { id_usuario: 'usuario-1' } };
    service.crearMuestra.mockResolvedValue(dto);

    await expect(controller.create(dto as any, req as any)).resolves.toEqual(dto);
    expect(service.crearMuestra).toHaveBeenCalledWith(dto, req.user);
  });

  it('should delegate findAll to MuestrasService', async () => {
    const req = { user: { id_usuario: 'usuario-1' } };
    service.obtenerMuestrasCalicata.mockResolvedValue([]);

    await expect(controller.findAll('calicata-1', req as any)).resolves.toEqual([]);
    expect(service.obtenerMuestrasCalicata).toHaveBeenCalledWith(
      'calicata-1',
      req.user,
    );
  });

  it('should delegate findOne to MuestrasService', async () => {
    const muestra = { id_muestra: '11111111-1111-4111-8111-111111111111' };
    const req = { user: { id_usuario: 'usuario-1' } };
    service.obtenerMuestra.mockResolvedValue(muestra);

    await expect(controller.findOne(muestra.id_muestra, req as any)).resolves.toEqual(
      muestra,
    );
    expect(service.obtenerMuestra).toHaveBeenCalledWith(
      muestra.id_muestra,
      req.user,
    );
  });

  it('should delegate remove to MuestrasService', async () => {
    const req = { user: { id_usuario: 'usuario-1' } };
    const result = { message: 'muestra eliminada correctamente' };
    service.eliminarMuestra.mockResolvedValue(result);

    await expect(
      controller.remove('11111111-1111-4111-8111-111111111111', req as any),
    ).resolves.toEqual(result);
    expect(service.eliminarMuestra).toHaveBeenCalledWith(
      '11111111-1111-4111-8111-111111111111',
      req.user,
    );
  });
});
