import { fail, redirect } from '@sveltejs/kit';
import { buscarPorSlug, formatarPreco } from '#lib/server/features/catalogo/service.ts';
import { formParaObjeto, novoPedidoSchema } from '#lib/server/features/pedidos/schema.ts';
import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { AppError, ouErroDePagina } from '#lib/server/platform/errors.ts';
import { limitar } from '#lib/server/platform/ratelimit.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const modelo = await ouErroDePagina(buscarPorSlug(params.slug));
	return { modelo: { ...modelo, preco: formatarPreco(modelo.precoCentavos) } };
};

export const actions: Actions = {
	default: async ({ request, params, getClientAddress }) => {
		const form = await request.formData();
		const valores = formParaObjeto(form);

		// Campo-isca: humanos não veem, robôs preenchem.
		if (valores.site_url) return fail(400, { valores, erros: { geral: 'Envio bloqueado.' } });

		try {
			// No máximo 5 pedidos por hora por IP: segura spam sem atrapalhar cliente real.
			await limitar('pedido', getClientAddress(), 5, 60 * 60);
		} catch (err) {
			if (err instanceof AppError)
				return fail(err.status, { valores, erros: { geral: err.message } });
			throw err;
		}

		const parse = novoPedidoSchema.safeParse(valores);
		if (!parse.success) {
			const erros: Record<string, string> = {};
			for (const issue of parse.error.issues) erros[String(issue.path[0])] ??= issue.message;
			return fail(400, { valores, erros });
		}

		const modelo = await buscarPorSlug(params.slug);
		const pedido = await pedidos.criar(modelo.id, parse.data);
		redirect(303, `/pedido/${pedido.token}?novo=1`);
	}
};
