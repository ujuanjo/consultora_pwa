import { jest } from '@jest/globals';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

class CalicatasServiceMock {
  obtenerCalicata = jest.fn();
}

const supabaseUpload = jest.fn();
const supabaseGetPublicUrl = jest.fn();
const supabaseRemove = jest.fn();
const supabaseFrom = jest.fn(() => ({
  upload: supabaseUpload,
  getPublicUrl: supabaseGetPublicUrl,
  remove: supabaseRemove,
}));
const createClient = jest.fn(() => ({
  storage: { from: supabaseFrom },
}));

jest.unstable_mockModule('@supabase/supabase-js', () => ({ createClient }));
jest.unstable_mockModule('../calicatas/calicatas.service', () => ({
  CalicatasService: CalicatasServiceMock,
}));
jest.unstable_mockModule('../usuarios/entities/usuario.entity', () => ({
  UsuarioEntity: class UsuarioEntity {},
}));
jest.unstable_mockModule('./entities/fotografia.entity', () => ({
  FotografiaEntity: class FotografiaEntity {},
}));

const { FotografiaEntity } = await import('./entities/fotografia.entity');
const { FotografiasService } = await import('./fotografias.service');

describe('FotografiasService', () => {
  let service: InstanceType<typeof FotografiasService>;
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
    id_foto: '11111111-1111-4111-8111-111111111111',
    numero_foto: 1,
    descripcion_foto: 'Foto de prueba',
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
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FotografiasService,
        {
          provide: getRepositoryToken(FotografiaEntity),
          useValue: repository,
        },
        {
          provide: CalicatasServiceMock,
          useValue: calicatasService,
        },
      ],
    }).compile();

    service = module.get(FotografiasService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should reject creation without a file', async () => {
    await expect(service.crearFoto(dto as any, undefined as any, consultor)).rejects
      .toBeInstanceOf(BadRequestException);
  });

  it('should upload and create a fotografia', async () => {
    const file = {
      originalname: 'foto.jpg',
      mimetype: 'image/jpeg',
      buffer: Buffer.from('image'),
    } as Express.Multer.File;
    const saved = {
      ...dto,
      url_foto: 'https://example.test/fotos-calicata/calida/foto.jpg',
    };

    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(null);
    repository.create.mockReturnValue(saved);
    repository.save.mockResolvedValue(saved);
    supabaseUpload.mockResolvedValue({ error: null });
    supabaseGetPublicUrl.mockReturnValue({ data: { publicUrl: saved.url_foto } });

    await expect(service.crearFoto(dto as any, file, consultor)).resolves.toEqual(saved);
    expect(calicatasService.obtenerCalicata).toHaveBeenCalledWith(dto.id_calicata, consultor);
    expect(supabaseFrom).toHaveBeenCalledWith('fotos-calicata');
  });

  it('should return an existing fotografia', async () => {
    const existing = { ...dto, url_foto: 'https://example.test/foto.jpg' };
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.findOneBy.mockResolvedValue(existing);

    await expect(
      service.crearFoto(dto as any, { originalname: 'foto.jpg' } as any, consultor),
    ).resolves.toEqual(existing);
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('should list fotografias belonging to a calicata', async () => {
    calicatasService.obtenerCalicata.mockResolvedValue({});
    repository.find.mockResolvedValue([dto]);

    await expect(
      service.obtenerFotosdeCalicata(dto.id_calicata, consultor),
    ).resolves.toEqual([dto]);
    expect(repository.find).toHaveBeenCalledWith({
      where: { id_calicata: dto.id_calicata },
      order: { numero_foto: 'asc' },
    });
  });

  it('should throw NotFoundException when a fotografia does not exist', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(
      service.obtenerFoto(dto.id_foto, consultor),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('should forbid a Consultor from another project owner', async () => {
    repository.findOne.mockResolvedValue({
      ...dto,
      calicata: { predio: { proyecto: { usuario: { id_usuario: 'usuario-2' } } } },
    });

    await expect(
      service.obtenerFoto(dto.id_foto, consultor),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('should remove an accessible fotografia and its storage object', async () => {
    const foto = {
      ...dto,
      url_foto: 'https://example.test/storage/v1/object/public/fotos-calicata/calida/foto.jpg',
      calicata: { predio: { proyecto: { usuario: { id_usuario: consultor.id_usuario } } } },
    };
    repository.findOne.mockResolvedValue(foto);
    repository.remove.mockResolvedValue(foto);
    supabaseRemove.mockResolvedValue({ error: null });

    await expect(service.eliminarFoto(dto.id_foto, consultor)).resolves.toEqual({
      message: 'fotografía eliminada correctametne',
    });
    expect(supabaseRemove).toHaveBeenCalledWith(['calida/foto.jpg']);
    expect(repository.remove).toHaveBeenCalledWith(foto);
  });
});
