import { formatarPreco, listarAtivos } from '#lib/server/features/catalogo/service.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const modelos = await listarAtivos();
	return {
		modelos: modelos.map((m) => ({ ...m, preco: formatarPreco(m.precoCentavos) }))
	};
};
