import axios, { AxiosError } from 'axios';
import { instagramAuthService } from './instagramAuth';

const INSTAGRAM_API_URL = 'https://www.instagram.com/api/v1';

export type CommentErrorCode =
  | 'INVALID_URL'
  | 'NOT_AUTHENTICATED'
  | 'NETWORK_ERROR'
  | 'RATE_LIMITED'
  | 'POST_NOT_FOUND'
  | 'COMMENT_FAILED'
  | 'UNKNOWN';

export type CommentResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: CommentErrorCode; message: string };

function classifyCommentError(error: unknown): { code: CommentErrorCode; message: string } {
  if (error instanceof AxiosError) {
    if (!error.response) {
      return { code: 'NETWORK_ERROR', message: 'Sem conexão com o Instagram. Verifique sua internet.' };
    }
    const status = error.response.status;
    if (status === 429) {
      return { code: 'RATE_LIMITED', message: 'Muitas requisições. Aguarde antes de tentar novamente.' };
    }
    if (status === 404) {
      return { code: 'POST_NOT_FOUND', message: 'Postagem não encontrada.' };
    }
    if (status === 401 || status === 403) {
      return { code: 'NOT_AUTHENTICATED', message: 'Sessão expirada. Faça login novamente.' };
    }
    return { code: 'UNKNOWN', message: `Erro do Instagram (HTTP ${status}).` };
  }
  return { code: 'UNKNOWN', message: error instanceof Error ? error.message : 'Erro desconhecido.' };
}

interface PostInfo {
  id: string;
  mediaId: string;
  caption: string;
  likeCount: number;
  commentCount: number;
}

export class InstagramCommentsService {
  private client = axios.create({
    baseURL: INSTAGRAM_API_URL,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      'X-IG-App-ID': '936619743392459',
      'X-ASBD-ID': '129272',
    },
  });

  async getPostInfo(postUrl: string): Promise<CommentResult<PostInfo>> {
    try {
      // Extract shortcode from URL
      const shortcodeMatch = postUrl.match(/\/p\/([^/?]+)/);
      if (!shortcodeMatch) {
        return { ok: false, code: 'INVALID_URL', message: 'URL do Instagram inválida. Use o formato: instagram.com/p/...' };
      }

      const shortcode = shortcodeMatch[1];

      // Get post info
      const response = await this.client.get(`/media/${shortcode}/info/`, {
        headers: {
          Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
        },
      });

      if (response.data.status === 'ok' && response.data.items && response.data.items[0]) {
        const item = response.data.items[0];
        return {
          ok: true,
          data: {
            id: item.id,
            mediaId: item.pk,
            caption: item.caption?.text || '',
            likeCount: item.like_count || 0,
            commentCount: item.comment_count || 0,
          },
        };
      }

      return { ok: false, code: 'POST_NOT_FOUND', message: 'Postagem não encontrada ou inacessível.' };
    } catch (error) {
      console.error('Error getting post info:', error);
      return { ok: false, ...classifyCommentError(error) };
    }
  }

  async getPostComments(mediaId: string): Promise<CommentResult<unknown[]>> {
    try {
      const response = await this.client.get(`/media/${mediaId}/comments/`, {
        headers: {
          Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
        },
      });

      if (response.data.status === 'ok' && response.data.comments) {
        return { ok: true, data: response.data.comments };
      }

      return { ok: true, data: [] };
    } catch (error) {
      console.error('Error getting post comments:', error);
      return { ok: false, ...classifyCommentError(error) };
    }
  }

  async postComment(mediaId: string, commentText: string): Promise<CommentResult<void>> {
    try {
      if (!instagramAuthService.isAuthenticated()) {
        return { ok: false, code: 'NOT_AUTHENTICATED', message: 'Sessão expirada. Faça login novamente.' };
      }

      const csrfResult = await this.getCsrfToken();
      if (!csrfResult.ok) {
        return csrfResult;
      }

      const response = await this.client.post(
        `/media/${mediaId}/comments/`,
        {
          comment_text: commentText,
        },
        {
          headers: {
            Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
            'X-CSRFToken': csrfResult.data,
          },
        }
      );

      if (response.data.status === 'ok') {
        return { ok: true, data: undefined };
      }
      return { ok: false, code: 'COMMENT_FAILED', message: 'Instagram rejeitou o comentário.' };
    } catch (error) {
      console.error('Error posting comment:', error);
      return { ok: false, ...classifyCommentError(error) };
    }
  }

  async getCsrfToken(): Promise<CommentResult<string>> {
    try {
      const response = await this.client.get('/accounts/login/', {
        headers: {
          Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
        },
      });

      const token = response.headers['x-csrftoken'];
      if (!token) {
        return { ok: false, code: 'UNKNOWN', message: 'Falha ao obter token CSRF do Instagram.' };
      }
      return { ok: true, data: token };
    } catch (error) {
      console.error('Error getting CSRF token:', error);
      return { ok: false, ...classifyCommentError(error) };
    }
  }

  // Simulate human behavior with random delays
  async postCommentWithDelay(
    mediaId: string,
    commentText: string,
    minDelayMs: number,
    maxDelayMs: number
  ): Promise<CommentResult<void>> {
    // Random delay between min and max
    const delay = Math.random() * (maxDelayMs - minDelayMs) + minDelayMs;
    
    // Add some randomness to make it more human-like
    const randomVariation = Math.random() * 0.3; // 0-30% variation
    const finalDelay = delay * (1 + randomVariation);

    await new Promise(resolve => setTimeout(resolve, finalDelay));

    // Random chance to "think" before posting (simulating human behavior)
    if (Math.random() < 0.1) { // 10% chance
      const thinkTime = Math.random() * 2000; // 0-2 seconds
      await new Promise(resolve => setTimeout(resolve, thinkTime));
    }

    return this.postComment(mediaId, commentText);
  }
}

export const instagramCommentsService = new InstagramCommentsService();
