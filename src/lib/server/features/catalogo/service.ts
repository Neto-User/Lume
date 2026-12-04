import { db } from '../../platform/db.ts';
import { redis } from '../../platform/redis.ts';
import { Erros } from '../../platform/errors.ts';

export type ModeloCard = {
	id: string;
	slug: string;
	nome: string;
	categoria: string;
	descricao: string;
	precoCentavos: number | null;
	prazoDias: number | null;
	selo: string | null;
	miniatura: string | null;
};

const CHAVE_CATALOGO = 'cache:catalogo:v1';
const TTL_SEG = 60;

const campos = {
	id: true,
	slug: true,
	nome: true,
	categoria: true,
	descricao: true,
	precoCentavos: true,
	prazoDias: true,
	selo: true,
	miniatura: true
} as const;

/**
 * Lista os modelos ativos. A home é a página mais acessada e o catálogo muda pouco,
 * então guardamos 60s no Redis. Se o Redis falhar, vai direto no banco.
 */
export async function listarAtivos(): Promise<ModeloCard[]> {
	try {
		const emCache = await redis.get(CHAVE_CATALOGO);
		if (emCache) return JSON.parse(emCache) as ModeloCard[];
	} catch {
		/* cache é otimização, não dependência */
	}

	const modelos = await db.modelo.findMany({
		where: { ativo: true },
		orderBy: [{ ordem: 'asc' }, { criadoEm: 'desc' }],
		select: campos
	});

	redis.set(CHAVE_CATALOGO, JSON.stringify(modelos), 'EX', TTL_SEG).catch(() => {});
	return modelos;
}

export async function buscarPorSlug(slug: string): Promise<ModeloCard> {
	const modelo = await db.modelo.findFirst({ where: { slug, ativo: true }, select: campos });
	if (!modelo) throw Erros.naoEncontrado('Modelo');
	return modelo;
}

/** Chame depois de criar/editar um modelo no painel. */
export async function limparCache() {
	await redis.del(CHAVE_CATALOGO).catch(() => {});
}

export function formatarPreco(centavos: number | null) {
	if (centavos == null) return 'Sob consulta';
	return (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
