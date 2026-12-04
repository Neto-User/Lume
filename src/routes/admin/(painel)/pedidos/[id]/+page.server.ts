import { fail } from '@sveltejs/kit';
import * as chat from '#lib/server/features/chat/service.ts';
import * as pedidos from '#lib/server/features/pedidos/service.ts';
import { CHECKLIST, STATUS_LABEL, statusSchema } from '#lib/server/features/pedidos/schema.ts';
import { ouErroDePagina } from '#lib/server/platform/errors.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	const pedido = await ouErroDePagina(pedidos.detalheParaPainel(params.id));
	const [mensagens] = await Promise.all([
		chat.listar(pedido.id),
		chat.marcarLidas(pedido.id, 'ADMIN')
	]);
	return {
		pedido,
		mensagens,
		statusLabels: STATUS_LABEL,
		checklistItens: CHECKLIST,
		checklist: pedido.checklist as Record<string, boolean | undefined>
	};
};

export const actions: Actions = {
	status: async ({ params, request }) => {
		const form = await request.formData();
		const parse = statusSchema.safeParse(form.get('status'));
		if (!parse.success) return fail(400, { erro: 'Status inválido.' });
		await pedidos.mudarStatus(params.id, parse.data);
		return { ok: 'Status atualizado.' };
	},
	checklist: async ({ params, request }) => {
		const form = await request.formData();
		const marcados = Object.fromEntries(CHECKLIST.map((c) => [c.id, form.get(c.id) === 'on']));
		await pedidos.salvarChecklist(params.id, marcados);
		return { ok: 'Checklist salvo.' };
	}
};
