import { redirect } from '@sveltejs/kit';
import { COOKIE_SESSAO, sair } from '#lib/server/features/auth/service.ts';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({ cookies }) => {
	await sair(cookies.get(COOKIE_SESSAO));
	cookies.delete(COOKIE_SESSAO, { path: '/' });
	redirect(303, '/admin/login');
};
