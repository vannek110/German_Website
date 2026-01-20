import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

/**
 * Service to handle authentication related tasks like JWT generation
 */
class AuthService {
    /**
     * Generate Access Token
     * @param id User ID
     * @returns JWT Access Token
     */
    public generateAccessToken(id: mongoose.Types.ObjectId | string): string {
        return jwt.sign({ id }, (process.env.JWT_ACCESS_SECRET as string) || 'dev-access-secret', {
            expiresIn: (process.env.JWT_ACCESS_EXPIRES_IN as any) || '15m',
        });
    }

    /**
     * Generate Refresh Token
     * @param id User ID
     * @returns JWT Refresh Token
     */
    public generateRefreshToken(id: mongoose.Types.ObjectId | string): string {
        return jwt.sign({ id }, (process.env.JWT_REFRESH_SECRET as string) || 'dev-refresh-secret', {
            expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN as any) || '7d',
        });
    }

    /**
     * Verify Access Token
     * @param token JWT Token
     */
    public verifyAccessToken(token: string): any {
        return jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'dev-access-secret');
    }

    /**
     * Verify Refresh Token
     * @param token JWT Token
     */
    public verifyRefreshToken(token: string): any {
        return jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret');
    }
}

export default new AuthService();
