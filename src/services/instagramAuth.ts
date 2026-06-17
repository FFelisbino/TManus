import axios from 'axios';
import CryptoJS from 'crypto-js';
import * as SecureStore from 'expo-secure-store';

const ENCRYPTION_KEY = 'instagram-giveaway-master-key';

const INSTAGRAM_BASE_URL = 'https://www.instagram.com';
const INSTAGRAM_API_URL = 'https://www.instagram.com/api/v1';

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
          'X-IG-App-ID': '936619743392459',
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
          const sessionCookie = cookies.find((c: string) => c.includes('sessionid='));
          if (sessionCookie) {
            const match = sessionCookie.match(/sessionid=([^;]+)/);
            if (match) {
              this.sessionId = match[1];
              await SecureStore.setItemAsync(`session_${username}`, this.sessionId);
              await SecureStore.setItemAsync(`userid_${username}`, this.userId!);
            }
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
      const userId = await SecureStore.getItemAsync(`userid_${username}`);
      if (sessionId) {
        this.sessionId = sessionId;
        this.userId = userId ?? null;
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
      await SecureStore.deleteItemAsync(`userid_${username}`);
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
    return !!this.sessionId;
  }

  static encryptPassword(password: string): string {
    return CryptoJS.AES.encrypt(password, ENCRYPTION_KEY).toString();
  }

  static decryptPassword(encrypted: string): string {
    const bytes = CryptoJS.AES.decrypt(encrypted, ENCRYPTION_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
  }
}

export const instagramAuthService = new InstagramAuthService();
