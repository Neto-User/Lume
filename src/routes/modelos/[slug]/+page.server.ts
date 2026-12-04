import { buscarPorSlug, formatarPreco } from '#lib/server/features/catalogo/service.ts';
import { ouErroDePagina } from '#lib/server/platform/errors.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const modelo = await ouErroDePagina(buscarPorSlug(params.slug));
	return {
		modelo: { ...modelo, preco: formatarPreco(modelo.precoCentavos) },
		// O HTML do modelo é um arquivo estático (static/previews/<slug>/index.html).
		previewUrl: `/previews/${modelo.slug}/index.html`
	};
};
