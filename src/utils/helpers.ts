/**
 * Gera um delay aleatório entre min e max
 */
export function getRandomDelay(minMs: number, maxMs: number): number {
  return Math.random() * (maxMs - minMs) + minMs;
}

/**
 * Simula comportamento humano com variação
 */
export function simulateHumanBehavior(baseDelay: number): number {
  const variation = Math.random() * 0.3; // 0-30% variation
  return baseDelay * (1 + variation);
}

/**
 * Valida URL do Instagram (posts e reels)
 */
export function isValidInstagramUrl(url: string): boolean {
  const pattern = /^https?:\/\/(www\.)?instagram\.com\/(p|reel)\/[a-zA-Z0-9_-]+\/?(\?[^#]*)?$/;
  return pattern.test(url);
}

/**
 * Extrai shortcode da URL (posts e reels)
 */
export function extractShortcodeFromUrl(url: string): string | null {
  const match = url.match(/\/(?:p|reel)\/([^/?]+)/);
  return match ? match[1] : null;
}

/**
 * Formata data para exibição
 */
export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Calcula tempo decorrido
 */
export function getElapsedTime(startTime: number, endTime: number): string {
  const seconds = Math.floor((endTime - startTime) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
}
