import { error } from '@sveltejs/kit';

/**
 * Erro de domínio que já sabe seu status HTTP.
 *
 * `code` é o contrato estável com a interface (é por ele que a tela decide o que mostrar);
 * `message` é um texto legível de fallback. Inspirado no httpx.APIError do Elevup.
 */
export class AppError extends Error {
	constructor(
		public status: number,
		public code: string,
		message: string,
		public details?: Record<string, unknown>
	) {
		super(message);
	}
}

export const Erros = {
	naoEncontrado: (oque = 'Recurso') => new AppError(404, 'not_found', `${oque} não encontrado.`),
	naoAutorizado: () => new AppError(401, 'unauthorized', 'Faça login para continuar.'),
	muitasTentativas: (segundos: number) =>
		new AppError(429, 'too_many_requests', 'Muitas tentativas. Aguarde um pouco e tente de novo.', {
			retryAfter: segundos
		}),
	invalido: (message: string, details?: Record<string, unknown>) =>
		new AppError(400, 'bad_request', message, details)
};

/**
 * Para `load` de páginas: transforma AppError em erro do SvelteKit (mostra a +error.svelte
 * com o status certo). Qualquer outro erro sobe como está (vira 500).
 */
export async function ouErroDePagina<T>(p: Promise<T>): Promise<T> {
	try {
		return await p;
	} catch (err) {
		if (err instanceof AppError) error(err.status, err.message);
		throw err;
	}
}

/** Resposta JSON padrão de sucesso: { data }. */
export function ok(data: unknown, status = 200) {
	return Response.json({ data }, { status });
}

/** Resposta JSON padrão de erro: { error: { code, message, details? } }. */
export function falha(err: unknown) {
	if (err instanceof AppError) {
		const headers = new Headers();
		if (err.status === 429 && err.details?.retryAfter) {
			headers.set('Retry-After', JSON.stringify(err.details.retryAfter));
		}
		return Response.json(
			{ error: { code: err.code, message: err.message, details: err.details } },
			{ status: err.status, headers }
		);
	}
	console.error(err);
	return Response.json(
		{ error: { code: 'internal_error', message: 'Algo deu errado. Tente novamente.' } },
		{ status: 500 }
	);
}
