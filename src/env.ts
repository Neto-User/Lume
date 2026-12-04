import { defineEnvVars } from '@sveltejs/kit/env';
import { building } from '$app/env';
import { z } from 'zod';

/**
 * Toda variável de ambiente do app passa por aqui e é validada na subida.
 * Se faltar algo, o servidor nem liga: melhor falhar no boot do que em produção
 * no meio de um pedido. (Mesma ideia do config.go do Elevup.)
 */
const obrigatoria = (descricao: string) =>
	building ? z.string().optional() : z.string().min(1, `${descricao} não definida`);

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'URL do Postgres (Neon). Use a URL com "-pooler" para o app.',
		schema: obrigatoria('DATABASE_URL')
	},
	REDIS_URL: {
		description:
			'URL do Redis (redis://host:porta). Sessões, rate limit, cache e chat em tempo real.',
		schema: obrigatoria('REDIS_URL')
	}
});
