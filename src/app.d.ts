// See https://svelte.dev/docs/kit/types#app.d.ts
import type { AdminSessao } from '#lib/server/features/auth/service.ts';

declare global {
	namespace App {
		interface Locals {
			/** Preenchido pelo hooks.server.ts só nas rotas do painel. */
			admin: AdminSessao | null;
		}
	}
}

export {};
