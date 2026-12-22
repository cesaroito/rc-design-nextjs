interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

// Contagem em memória, por instância do servidor. Reduz abuso sem depender de um serviço externo.
export function createRateLimiter({ limit, windowMs }: RateLimitOptions) {
  const attempts = new Map<string, number[]>();

  return function allow(key: string, now = Date.now()): boolean {
    for (const [storedKey, times] of attempts) {
      const recent = times.filter((time) => now - time < windowMs);
      if (recent.length) attempts.set(storedKey, recent);
      else attempts.delete(storedKey);
    }

    const recent = attempts.get(key) ?? [];
    if (recent.length >= limit) return false;
    attempts.set(key, [...recent, now]);
    return true;
  };
}
