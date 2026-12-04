import { respostaSSE } from '#lib/server/platform/realtime.ts';
import type { RequestHandler } from './$types';

/** Stream do painel: pedido novo e mensagem nova de cliente, de qualquer pedido. */
export const GET: RequestHandler = ({ request }) => respostaSSE('admin', request);
