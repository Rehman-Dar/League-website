import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

export interface User {
  email: string;
  name: string;
}

export interface AuthSession {
  user: User;
  expires: string;
}

// Hardcoded admin user
const ADMIN_USER = {
  email: 'usman@rtcleague.com',
  password: 'Rtcleague1@',
  name: 'Admin User'
};

export class AuthService {
  private static readonly SESSION_COOKIE = 'auth-session';
  private static readonly SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

  /**
   * Authenticate user with email and password
   */
  static async authenticate(email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> {
    try {
      // Check credentials
      if (email === ADMIN_USER.email && password === ADMIN_USER.password) {
        const user: User = {
          email: ADMIN_USER.email,
          name: ADMIN_USER.name
        };

        return { success: true, user };
      } else {
        return { success: false, error: 'Invalid email or password' };
      }
    } catch (error) {
      return { success: false, error: 'Authentication failed' };
    }
  }

  /**
   * Create session cookie
   */
  static createSessionCookie(user: User): string {
    const session: AuthSession = {
      user,
      expires: new Date(Date.now() + this.SESSION_DURATION).toISOString()
    };

    const sessionData = Buffer.from(JSON.stringify(session)).toString('base64');
    return `${this.SESSION_COOKIE}=${sessionData}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${this.SESSION_DURATION / 1000}`;
  }

  /**
   * Get current session from cookies (server-side)
   */
  static async getSession(): Promise<AuthSession | null> {
    try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get(this.SESSION_COOKIE);

      if (!sessionCookie) {
        return null;
      }

      const sessionData = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
      
      // Check if session is expired
      if (new Date(sessionData.expires) < new Date()) {
        return null;
      }

      return sessionData;
    } catch (error) {
      return null;
    }
  }

  /**
   * Get current session from request (middleware)
   */
  static getSessionFromRequest(request: NextRequest): AuthSession | null {
    try {
      const sessionCookie = request.cookies.get(this.SESSION_COOKIE);

      if (!sessionCookie) {
        return null;
      }

      const sessionData = JSON.parse(Buffer.from(sessionCookie.value, 'base64').toString());
      
      // Check if session is expired
      if (new Date(sessionData.expires) < new Date()) {
        return null;
      }

      return sessionData;
    } catch (error) {
      return null;
    }
  }

  /**
   * Clear session cookie
   */
  static clearSessionCookie(): string {
    return `${this.SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
  }

  /**
   * Check if user is authenticated (server-side)
   */
  static async isAuthenticated(): Promise<boolean> {
    const session = await this.getSession();
    return session !== null;
  }

  /**
   * Check if user is authenticated (middleware)
   */
  static isAuthenticatedFromRequest(request: NextRequest): boolean {
    const session = this.getSessionFromRequest(request);
    return session !== null;
  }
}
