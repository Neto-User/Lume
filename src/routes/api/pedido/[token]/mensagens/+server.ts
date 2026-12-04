import * as chat from '#lib/server/features/chat/service.ts';
import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { falha, ok } from '#lib/server/platform/errors.ts';
import { limitar } from '#lib/server/platform/ratelimit.ts';
import type { RequestHandler } from './$types';

/** Cliente envia mensagem. Autenticação = conhecer o token do pedido. */
export const POST: RequestHandler = async ({ params, request, getClientAddress }) => {
	try {
		await limitar('chat-cliente', getClientAddress(), 30, 60);
		const pedido = await pedidos.buscarPorToken(params.token);
		const corpo: unknown = await request.json().catch(() => ({}));
		return ok(await chat.enviar(pedido.id, 'CLIENTE', corpo), 201);
	} catch (err) {
		return falha(err);
	}
};
