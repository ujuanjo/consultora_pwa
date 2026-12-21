import { jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { CatalogosController } from './catalogos.controller';
import { CatalogosService } from './catalogos.service';

describe('CatalogosController', () => {
  let controller: CatalogosController;
  let service: jest.Mocked<Pick<CatalogosService, 'findAll'>>;

  beforeEach(async () => {
    service = {
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [CatalogosController],
      providers: [
        {
          provide: CatalogosService,
          useValue: service,
        },
      ],
    }).compile();

    controller = module.get<CatalogosController>(CatalogosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should delegate findAll to CatalogosService', async () => {
    const catalogos = [
      {
        id_catalogo: 1,
        criterio: 'tipo_suelo',
        valor: 'Arcilloso',
        orden: 1,
      },
    ];
    service.findAll.mockResolvedValue(catalogos);

    await expect(controller.findAll()).resolves.toEqual(catalogos);
    expect(service.findAll).toHaveBeenCalledTimes(1);
  });
});
