import * as chat from '#lib/server/features/chat/service.ts';
import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { falha, ok } from '#lib/server/platform/errors.ts';
import type { RequestHandler } from './$types';

/** Secretaria responde o cliente. A sessão já foi conferida no hooks.server.ts. */
export const POST: RequestHandler = async ({ params, request }) => {
	try {
		const pedido = await pedidos.detalheParaPainel(params.id);
		const corpo: unknown = await request.json().catch(() => ({}));
		return ok(await chat.enviar(pedido.id, 'ADMIN', corpo), 201);
	} catch (err) {
		return falha(err);
	}
};
