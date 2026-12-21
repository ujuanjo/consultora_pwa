import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CatalogosService } from './catalogos.service';
import { CatalogoEntity } from './entities/catalogo.entity';

describe('CatalogosService', () => {
  let service: CatalogosService;
  let repository: jest.Mocked<Pick<Repository<CatalogoEntity>, 'find'>>;

  beforeEach(async () => {
    repository = {
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CatalogosService,
        {
          provide: getRepositoryToken(CatalogoEntity),
          useValue: repository,
        },
      ],
    }).compile();

    service = module.get<CatalogosService>(CatalogosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should find all catalogs ordered by criterio and orden', async () => {
    const catalogos: CatalogoEntity[] = [
      {
        id_catalogo: 1,
        criterio: 'tipo_suelo',
        valor: 'Arcilloso',
        orden: 1,
      },
    ];
    repository.find.mockResolvedValue(catalogos);

    await expect(service.findAll()).resolves.toEqual(catalogos);
    expect(repository.find).toHaveBeenCalledWith({
      order: { criterio: 'ASC', orden: 'ASC' },
    });
  });
});
