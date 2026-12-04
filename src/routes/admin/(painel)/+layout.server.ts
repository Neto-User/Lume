import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

// O hooks.server.ts já barra quem não tem sessão; esta checagem é a segunda camada.
export const load: LayoutServerLoad = ({ locals }) => {
	if (!locals.admin) redirect(303, '/admin/login');
	return { admin: locals.admin };
};
