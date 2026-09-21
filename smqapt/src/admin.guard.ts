import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';

interface AuthenticatedRequest {
    user?: { isAdmin?: boolean };
}

@Injectable()
export class AdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

        if (request.user?.isAdmin !== true) {
            throw new ForbiddenException('admin privileges are required');
        }

        return true;
    }
}
