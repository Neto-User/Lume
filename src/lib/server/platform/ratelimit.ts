import { redis } from './redis.ts';
import { Erros } from './errors.ts';

/**
 * Rate limit por janela fixa no Redis (INCR + EXPIRE NX numa transação).
 *
 * Se o Redis cair, a requisição PASSA: preferimos o site no ar a derrubar
 * o formulário por causa do contador. (Mesma decisão do ratelimit do Elevup.)
 *
 * Lança AppError 429 quando estoura o limite.
 */
export async function limitar(nome: string, chave: string, max: number, janelaSeg: number) {
	const key = `ratelimit:${nome}:${chave}`;
	let total: number;
	try {
		const res = await redis.multi().incr(key).expire(key, janelaSeg, 'NX').exec();
		total = Number(res?.[0]?.[1] ?? 0);
	} catch (err) {
		console.warn('[ratelimit] indisponível', nome, (err as Error).message);
		return;
	}
	if (total > max) throw Erros.muitasTentativas(janelaSeg);
}
