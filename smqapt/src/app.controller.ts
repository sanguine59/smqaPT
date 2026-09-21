import {
    BadRequestException,
    Controller,
    Get,
    Header,
    NotFoundException,
    Post,
    Query,
    UseGuards,
} from '@nestjs/common';
import { AppService, type Ticket, type User } from './app.service.js';
import { register } from './metrics.js';
import { AdminGuard } from './admin.guard.js';

function requireText(value: unknown, name: string): string {
    if (typeof value !== 'string' || value.trim() === '') {
        throw new BadRequestException(
            `${name} is required and cannot be empty`,
        );
    }

    return value.trim();
}

function validateEmail(value: unknown): string {
    const email = requireText(value, 'email');
    const parts = email.split('@');
    const domain = parts[1] ?? '';
    const dot = domain.lastIndexOf('.');

    if (
        email.includes(' ') ||
        parts.length !== 2 ||
        parts[0].length === 0 ||
        domain.length === 0 ||
        dot <= 0 ||
        dot === domain.length - 1
    ) {
        throw new BadRequestException(
            `"${email}" is not a valid email address`,
        );
    }

    return email;
}

function validateId(value: unknown, name: string): number {
    const raw = typeof value === 'string' ? value.trim() : value;

    if (raw === null || raw === undefined || raw === '') {
        throw new BadRequestException(
            `${name} is required and cannot be empty`,
        );
    }

    const id = Number(raw);

    if (!Number.isInteger(id) || id <= 0) {
        throw new BadRequestException(`${name} must be a positive integer`);
    }

    return id;
}

@Controller()
export class AppController {
    constructor(private readonly appService: AppService) {}

    @Get()
    getHello(): string {
        return this.appService.getHello();
    }

    @Get('metrics')
    @Header('Content-Type', register.contentType)
    async metrics(): Promise<string> {
        return register.metrics();
    }

    @Get('user')
    async getUser(@Query('email') email: string): Promise<User> {
        const validEmail = validateEmail(email);
        const user = await this.appService.findUser(validEmail);

        if (!user) {
            throw new NotFoundException(`no user with email ${validEmail}`);
        }

        return user;
    }

    @Post('ticket')
    async insertTicket(
        @Query('user_id') user_id: number,
        @Query('event_id') event_id: number,
    ): Promise<Ticket> {
        const userId = validateId(user_id, 'user_id');
        const eventId = validateId(event_id, 'event_id');

        if (!(await this.appService.findEvent(eventId))) {
            throw new BadRequestException(
                `event ${eventId} is not available for purchase`,
            );
        }

        return this.appService.insertTicket(userId, eventId);
    }

    @Post('organizer')
    @UseGuards(AdminGuard)
    async insertOrganizer(
        @Query('organizer_name') organizer_name: string,
    ): Promise<void> {
        const organizerName = requireText(organizer_name, 'organizer_name');
        return this.appService.insertOrganizer(organizerName);
    }
}
