import { Redis } from 'ioredis';
import { REDIS_URL } from '$app/env/private';

/**
 * Dois clientes Redis:
 * - `redis`: comandos normais (sessão, rate limit, cache, publish).
 * - `subscriber`: só escuta canais do pub/sub. Um cliente em modo subscribe
 *   não aceita outros comandos, por isso ele é separado.
 */
const global = globalThis as unknown as { __redis?: Redis; __redisSub?: Redis };

function criar(nome: string) {
	const client = new Redis(REDIS_URL!, { maxRetriesPerRequest: 2, lazyConnect: false });
	client.on('error', (err) => console.warn(`[redis:${nome}]`, err.message));
	return client;
}

export const redis = global.__redis ?? criar('cmd');
export const subscriber = global.__redisSub ?? criar('sub');

global.__redis = redis;
global.__redisSub = subscriber;
