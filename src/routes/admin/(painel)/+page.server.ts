import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { STATUS_LABEL, statusSchema } from '#lib/server/features/pedidos/schema.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ url }) => {
	const filtro = statusSchema.safeParse(url.searchParams.get('status'));
	const status = filtro.success ? filtro.data : undefined;

	const [lista, contagem] = await Promise.all([
		pedidos.listarParaPainel(status),
		pedidos.contarPorStatus()
	]);
	return { lista, contagem, filtro: status ?? null, statusLabels: STATUS_LABEL };
};
