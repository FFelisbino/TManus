import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const INSTAGRAM_BASE_URL = process.env.INSTAGRAM_BASE_URL || 'https://www.instagram.com';
const INSTAGRAM_API_URL = process.env.INSTAGRAM_API_URL || 'https://www.instagram.com/api/v1';
const IG_APP_ID = process.env.INSTAGRAM_APP_ID || '936619743392459';

interface LoginResponse {
  status: string;
  user?: {
    pk: number;
    username: string;
    full_name: string;
    profile_pic_url: string;
  };
}

export class InstagramAuthService {
  private sessionId: string | null = null;
  private userId: string | null = null;
  private username: string | null = null;

  async login(username: string, password: string): Promise<boolean> {
    try {
      const client = axios.create({
        baseURL: INSTAGRAM_API_URL,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'X-IG-App-ID': IG_APP_ID,
          'X-ASBD-ID': '129272',
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      // Get CSRF token first
      const csrfResponse = await client.get('/accounts/login/');
      const csrfToken = csrfResponse.headers['x-csrftoken'];

      // Attempt login
      const loginData = new URLSearchParams({
        username,
        password,
        enc_password: `#PWD_INSTAGRAM_BROWSER:0:${Date.now()}:${password}`,
      });

      const loginResponse = await client.post('/accounts/login/', loginData, {
        headers: {
          'X-CSRFToken': csrfToken,
        },
      });

      if (loginResponse.data.status === 'ok' && loginResponse.data.user) {
        this.userId = loginResponse.data.user.pk.toString();
        this.username = username;
        
        // Store session ID from cookies
        const cookies = loginResponse.headers['set-cookie'];
        if (cookies) {
          const sessionIdMatch = cookies.find((c: string) => c.includes('sessionid'));
          if (sessionIdMatch) {
            this.sessionId = sessionIdMatch.split('=')[1].split(';')[0];
            await SecureStore.setItemAsync(`session_${username}`, this.sessionId);
          }
        }

        return true;
      }

      return false;
    } catch (error) {
      console.error('Instagram login error:', error);
      return false;
    }
  }

  async restoreSession(username: string): Promise<boolean> {
    try {
      const sessionId = await SecureStore.getItemAsync(`session_${username}`);
      if (sessionId) {
        this.sessionId = sessionId;
        this.username = username;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error restoring session:', error);
      return false;
    }
  }

  async logout(username: string): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(`session_${username}`);
      this.sessionId = null;
      this.userId = null;
      this.username = null;
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }

  getSessionId(): string | null {
    return this.sessionId;
  }

  getUserId(): string | null {
    return this.userId;
  }

  getUsername(): string | null {
    return this.username;
  }

  isAuthenticated(): boolean {
    return !!this.sessionId && !!this.userId;
  }
}

export const instagramAuthService = new InstagramAuthService();
