import axios from 'axios';
import { instagramAuthService } from './instagramAuth';
import { isValidInstagramUrl } from '../utils/helpers';

const INSTAGRAM_API_URL = process.env.INSTAGRAM_API_URL || 'https://www.instagram.com/api/v1';
const IG_APP_ID = process.env.INSTAGRAM_APP_ID || '936619743392459';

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
      'X-IG-App-ID': IG_APP_ID,
      'X-ASBD-ID': '129272',
    },
  });

  async getPostInfo(postUrl: string): Promise<PostInfo | null> {
    try {
      if (!isValidInstagramUrl(postUrl)) {
        console.error('Invalid Instagram post URL');
        return null;
      }

      // Extract shortcode from URL
      const shortcodeMatch = postUrl.match(/\/p\/([^/?]+)/);
      if (!shortcodeMatch) {
        console.error('Could not extract shortcode from URL');
        return null;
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
          id: item.id,
          mediaId: item.pk,
          caption: item.caption?.text || '',
          likeCount: item.like_count || 0,
          commentCount: item.comment_count || 0,
        };
      }

      return null;
    } catch (error) {
      console.error('Error getting post info:', error);
      return null;
    }
  }

  async getPostComments(mediaId: string): Promise<any[]> {
    try {
      const response = await this.client.get(`/media/${mediaId}/comments/`, {
        headers: {
          Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
        },
      });

      if (response.data.status === 'ok' && response.data.comments) {
        return response.data.comments;
      }

      return [];
    } catch (error) {
      console.error('Error getting post comments:', error);
      return [];
    }
  }

  async postComment(mediaId: string, commentText: string): Promise<boolean> {
    try {
      if (!instagramAuthService.isAuthenticated()) {
        console.error('Not authenticated');
        return false;
      }

      const response = await this.client.post(
        `/media/${mediaId}/comments/`,
        {
          comment_text: commentText,
        },
        {
          headers: {
            Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
            'X-CSRFToken': await this.getCsrfToken(),
          },
        }
      );

      return response.data.status === 'ok';
    } catch (error) {
      console.error('Error posting comment:', error);
      return false;
    }
  }

  async getCsrfToken(): Promise<string> {
    try {
      const response = await this.client.get('/accounts/login/', {
        headers: {
          Cookie: `sessionid=${instagramAuthService.getSessionId()}`,
        },
      });

      return response.headers['x-csrftoken'] || '';
    } catch (error) {
      console.error('Error getting CSRF token:', error);
      return '';
    }
  }

  // Simulate human behavior with random delays
  async postCommentWithDelay(
    mediaId: string,
    commentText: string,
    minDelayMs: number,
    maxDelayMs: number
  ): Promise<boolean> {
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
