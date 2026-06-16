export interface InstagramProfile {
  id: string;
  username: string;
  password: string;
  sessionId?: string;
  createdAt: number;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: number;
}

export interface DelayConfig {
  minDelay: number;
  maxDelay: number;
  createdAt: number;
}

export interface CommentHistory {
  id: string;
  profileId: string;
  postUrl: string;
  commentText: string;
  timestamp: number;
  status: 'success' | 'failed' | 'pending';
  errorMessage?: string;
}

export interface PostingSession {
  id: string;
  profileId: string;
  startTime: number;
  endTime?: number;
  totalComments: number;
  successfulComments: number;
  failedComments: number;
  status: 'running' | 'completed' | 'paused';
}
