import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { falha } from '#lib/server/platform/errors.ts';
import { respostaSSE } from '#lib/server/platform/realtime.ts';
import type { RequestHandler } from './$types';

/** Stream SSE do pedido: mensagens novas da secretaria e mudanças de status. */
export const GET: RequestHandler = async ({ params, request }) => {
	try {
		const pedido = await pedidos.buscarPorToken(params.token);
		return respostaSSE(`pedido:${pedido.id}`, request);
	} catch (err) {
		return falha(err);
	}
};
