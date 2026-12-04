import { fail, redirect } from '@sveltejs/kit';
import { dev } from '$app/env';
import { COOKIE_SESSAO, DURACAO_SESSAO_SEG, entrar } from '#lib/server/features/auth/service.ts';
import { AppError } from '#lib/server/platform/errors.ts';
import { limitar } from '#lib/server/platform/ratelimit.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => {
	if (locals.admin) redirect(303, '/admin');
};

/** Só aceita voltar para dentro do painel (evita "open redirect"). */
const destinoSeguro = (v: string | null) =>
	v && v.startsWith('/admin') && !v.startsWith('//') ? v : '/admin';

export const actions: Actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const form = await request.formData();
		const campo = (k: string) => {
			const v = form.get(k);
			return typeof v === 'string' ? v : '';
		};
		const email = campo('email');
		const senha = campo('senha');

		try {
			// Força bruta: 8 tentativas a cada 15 min por IP.
			await limitar('login', getClientAddress(), 8, 15 * 60);
		} catch (err) {
			if (err instanceof AppError) return fail(err.status, { email, erro: err.message });
			throw err;
		}

		const sid = await entrar(email, senha);
		if (!sid) return fail(400, { email, erro: 'E-mail ou senha incorretos.' });

		cookies.set(COOKIE_SESSAO, sid, {
			path: '/',
			httpOnly: true,
			sameSite: 'lax',
			secure: !dev,
			maxAge: DURACAO_SESSAO_SEG
		});
		redirect(303, destinoSeguro(url.searchParams.get('voltar')));
	}
};
