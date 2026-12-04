import { respostaSSE } from '#lib/server/platform/realtime.ts';
import type { RequestHandler } from './$types';

/** Stream do chat de um pedido, visto pela secretaria. */
export const GET: RequestHandler = ({ params, request }) =>
	respostaSSE(`pedido:${params.id}`, request);
