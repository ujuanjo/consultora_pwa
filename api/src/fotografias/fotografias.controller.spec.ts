import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';

class FirebaseAuthGuardMock {}
class RolesGuardMock {}
class FotografiasServiceMock {}

jest.unstable_mockModule('../auth/firebase-auth.guard', () => ({
  FirebaseAuthGuard: FirebaseAuthGuardMock,
}));
jest.unstable_mockModule('../auth/roles.guard', () => ({
  RolesGuard: RolesGuardMock,
}));
jest.unstable_mockModule('./fotografias.service', () => ({
  FotografiasService: FotografiasServiceMock,
}));

const { FotografiasController } = await import('./fotografias.controller');

describe('FotografiasController', () => {
  let controller: InstanceType<typeof FotografiasController>;
  let service: {
    crearFoto: jest.Mock;
    obtenerFotosdeCalicata: jest.Mock;
    obtenerFoto: jest.Mock;
    eliminarFoto: jest.Mock;
  };

  beforeEach(async () => {
    service = {
      crearFoto: jest.fn(),
      obtenerFotosdeCalicata: jest.fn(),
      obtenerFoto: jest.fn(),
      eliminarFoto: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [FotografiasController],
      providers: [
        {
          provide: FotografiasServiceMock,
          useValue: service,
        },
      ],
    })
      .overrideGuard(FirebaseAuthGuardMock)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuardMock)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get(FotografiasController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate create to FotografiasService', async () => {
    const dto = {
      id_foto: '11111111-1111-4111-8111-111111111111',
      id_calicata: '22222222-2222-4222-8222-222222222222',
      numero_foto: 1,
    };
    const file = { originalname: 'foto.jpg', mimetype: 'image/jpeg' } as Express.Multer.File;
    const req = { user: { id_usuario: 'usuario-1' } };
    service.crearFoto.mockResolvedValue(dto);

    await expect(controller.create(dto as any, file, req as any)).resolves.toEqual(dto);
    expect(service.crearFoto).toHaveBeenCalledWith(dto, file, req.user);
  });

  it('should delegate findByCalicata to FotografiasService', async () => {
    const req = { user: { id_usuario: 'usuario-1' } };
    service.obtenerFotosdeCalicata.mockResolvedValue([]);

    await expect(controller.findByCalicata('calicata-1', req as any)).resolves.toEqual([]);
    expect(service.obtenerFotosdeCalicata).toHaveBeenCalledWith(
      'calicata-1',
      req.user,
    );
  });

  it('should delegate findOne to FotografiasService', async () => {
    const foto = { id_foto: 'foto-1' };
    const req = { user: { id_usuario: 'usuario-1' } };
    service.obtenerFoto.mockResolvedValue(foto);

    await expect(controller.findOne('foto-1', req as any)).resolves.toEqual(foto);
    expect(service.obtenerFoto).toHaveBeenCalledWith('foto-1', req.user);
  });

  it('should delegate remove to FotografiasService', async () => {
    const req = { user: { id_usuario: 'usuario-1' } };
    const result = { message: 'fotografía eliminada correctametne' };
    service.eliminarFoto.mockResolvedValue(result);

    await expect(controller.remove('foto-1', req as any)).resolves.toEqual(result);
    expect(service.eliminarFoto).toHaveBeenCalledWith('foto-1', req.user);
  });
});
