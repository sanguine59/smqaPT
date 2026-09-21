import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
    let appController: AppController;
    let appService: AppService;

    beforeEach(async () => {
        const app: TestingModule = await Test.createTestingModule({
            controllers: [AppController],
            providers: [AppService],
        }).compile();

        appController = app.get<AppController>(AppController);
        appService = app.get<AppService>(AppService);
    });

    describe('root', () => {
        it('should return "Hello World!"', () => {
            expect(appController.getHello()).toBe('Hello World!');
        });
    });

    // describe('insert ticket', () => {
    //     it('should create new ticket', async () => {
    //         const insert = vi
    //             .spyOn(appService, 'insertTicket')
    //             .mockResolvedValue(undefined);

    //         await expect(
    //             appController.insertTicket(1, 1),
    //         ).resolves.toBeUndefined();

    //         expect(insert).toHaveBeenCalledWith(1, 1);
    //     });
    // });
});
