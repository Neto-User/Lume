import { randomBytes } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';
import { db } from '../../platform/db.ts';
import { redis } from '../../platform/redis.ts';

/**
 * Sessão do painel guardada no Redis (não em JWT):
 * - dá para derrubar uma sessão na hora (logout de verdade);
 * - o cookie carrega só um id aleatório, sem dados.
 */
export const COOKIE_SESSAO = 'lume_sessao';
export const DURACAO_SESSAO_SEG = 60 * 60 * 24 * 7; // 7 dias

export type AdminSessao = { id: string; nome: string; email: string };

const chave = (sid: string) => `sessao:${sid}`;

// Hash fixo para comparar quando o e-mail não existe: o tempo de resposta fica igual
// e ninguém descobre quais e-mails estão cadastrados medindo a demora.
let hashFalso: Promise<string> | undefined;

export async function entrar(email: string, senha: string): Promise<string | null> {
	const admin = await db.admin.findUnique({ where: { email: email.toLowerCase().trim() } });
	hashFalso ??= hash(randomBytes(16).toString('hex'));
	const valido = await verify(admin?.senhaHash ?? (await hashFalso), senha).catch(() => false);
	if (!admin || !valido) return null;

	const sid = randomBytes(32).toString('base64url');
	const dados: AdminSessao = { id: admin.id, nome: admin.nome, email: admin.email };
	await redis.set(chave(sid), JSON.stringify(dados), 'EX', DURACAO_SESSAO_SEG);
	return sid;
}

export async function sessao(sid: string | undefined): Promise<AdminSessao | null> {
	if (!sid) return null;
	try {
		const bruto = await redis.get(chave(sid));
		return bruto ? (JSON.parse(bruto) as AdminSessao) : null;
	} catch {
		return null;
	}
}

export async function sair(sid: string | undefined) {
	if (sid) await redis.del(chave(sid)).catch(() => {});
}
