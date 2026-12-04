import * as chat from '#lib/server/features/chat/service.ts';
import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { STATUS_LABEL } from '#lib/server/features/pedidos/schema.ts';
import { ouErroDePagina } from '#lib/server/platform/errors.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, url, setHeaders }) => {
	// O token é um segredo: a página nunca vai para cache compartilhado.
	setHeaders({ 'Cache-Control': 'private, no-store' });

	const pedido = await ouErroDePagina(pedidos.buscarPorToken(params.token));
	const [mensagens] = await Promise.all([
		chat.listar(pedido.id),
		chat.marcarLidas(pedido.id, 'CLIENTE')
	]);

	return { pedido, mensagens, statusLabels: STATUS_LABEL, novo: url.searchParams.has('novo') };
};
