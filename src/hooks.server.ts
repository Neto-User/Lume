import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { COOKIE_SESSAO, sessao } from '#lib/server/features/auth/service.ts';

/**
 * 1) Carrega a sessão do painel (se houver) em `locals.admin`.
 * 2) Protege tudo em /admin e /api/admin, menos a tela de login.
 * 3) Cabeçalhos de segurança em todas as respostas.
 */
export const handle: Handle = async ({ event, resolve }) => {
	const path = event.url.pathname;
	const areaAdmin = path.startsWith('/admin') || path.startsWith('/api/admin');

	event.locals.admin = areaAdmin ? await sessao(event.cookies.get(COOKIE_SESSAO)) : null;

	if (areaAdmin && !event.locals.admin && path !== '/admin/login') {
		if (path.startsWith('/api/')) {
			return Response.json(
				{ error: { code: 'unauthorized', message: 'Faça login para continuar.' } },
				{ status: 401 }
			);
		}
		redirect(303, `/admin/login?voltar=${encodeURIComponent(path)}`);
	}

	const response = await resolve(event);

	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	// Ninguém de fora embute o app. (Os modelos em static/previews são arquivos estáticos,
	// não passam por aqui, e a própria vitrine os abre em <iframe>.)
	response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	if (areaAdmin) response.headers.set('Cache-Control', 'no-store');

	return response;
};
