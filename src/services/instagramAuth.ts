import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

const INSTAGRAM_API_URL = 'https://www.instagram.com/api/v1';

export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'NETWORK_ERROR'
  | 'RATE_LIMITED'
  | 'TWO_FACTOR_REQUIRED'
  | 'SESSION_EXPIRED'
  | 'STORAGE_ERROR'
  | 'UNKNOWN';

export type AuthResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: AuthErrorCode; message: string };

function classifyAxiosError(error: unknown): { code: AuthErrorCode; message: string } {
  if (error instanceof AxiosError) {
    if (!error.response) {
      return { code: 'NETWORK_ERROR', message: 'Sem conexão com o Instagram. Verifique sua internet.' };
    }
    const status = error.response.status;
    if (status === 429) {
      return { code: 'RATE_LIMITED', message: 'Muitas tentativas. Aguarde alguns minutos.' };
    }
    if (status === 401 || status === 400) {
      const body = error.response.data;
      if (body?.two_factor_required) {
        return { code: 'TWO_FACTOR_REQUIRED', message: 'Autenticação de dois fatores necessária.' };
      }
      return { code: 'INVALID_CREDENTIALS', message: 'Usuário ou senha incorretos.' };
    }
    return { code: 'UNKNOWN', message: `Erro do Instagram (HTTP ${status}).` };
  }
  return { code: 'UNKNOWN', message: error instanceof Error ? error.message : 'Erro desconhecido.' };
}

export class InstagramAuthService {
  private sessionId: string | null = null;
  private userId: string | null = null;
  private username: string | null = null;

  async login(username: string, password: string): Promise<AuthResult<void>> {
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
          const sessionIdMatch = cookies.find((c: string) => c.includes('sessionid'));
          if (sessionIdMatch) {
            this.sessionId = sessionIdMatch.split('=')[1].split(';')[0];
            await SecureStore.setItemAsync(`session_${username}`, this.sessionId);
          }
        }

        return { ok: true, data: undefined };
      }

      return { ok: false, code: 'INVALID_CREDENTIALS', message: 'Usuário ou senha incorretos.' };
    } catch (error) {
      console.error('Instagram login error:', error);
      return { ok: false, ...classifyAxiosError(error) };
    }
  }

  async restoreSession(username: string): Promise<AuthResult<void>> {
    try {
      const sessionId = await SecureStore.getItemAsync(`session_${username}`);
      if (sessionId) {
        this.sessionId = sessionId;
        this.username = username;
        return { ok: true, data: undefined };
      }
      return { ok: false, code: 'SESSION_EXPIRED', message: 'Sessão expirada. Faça login novamente.' };
    } catch (error) {
      console.error('Error restoring session:', error);
      return { ok: false, code: 'STORAGE_ERROR', message: 'Falha ao acessar armazenamento seguro.' };
    }
  }

  async logout(username: string): Promise<AuthResult<void>> {
    try {
      await SecureStore.deleteItemAsync(`session_${username}`);
      this.sessionId = null;
      this.userId = null;
      this.username = null;
      return { ok: true, data: undefined };
    } catch (error) {
      console.error('Error logging out:', error);
      return { ok: false, code: 'STORAGE_ERROR', message: 'Falha ao limpar sessão.' };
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
