import { redis, subscriber } from './redis.ts';

/**
 * Tempo real via Redis pub/sub + Server-Sent Events.
 *
 * Por que assim:
 * - SSE é HTTP comum: funciona com o adapter-node no Railway sem servidor de WebSocket à parte.
 * - O Redis entrega a mensagem para TODAS as instâncias do app. Se um dia você subir
 *   2 réplicas, o cliente conectado na réplica A recebe o que a secretaria mandou pela B.
 *
 * Canais:
 *   pedido:<id>   → mensagens e mudança de status daquele pedido
 *   admin         → eventos do painel (pedido novo, mensagem nova de cliente)
 */
export type Evento =
	| { tipo: 'mensagem'; pedidoId: string; mensagem: MensagemEvento }
	| { tipo: 'status'; pedidoId: string; status: string }
	| { tipo: 'pedido_novo'; pedidoId: string; numero: number; nome: string };

export type MensagemEvento = {
	id: string;
	autor: 'CLIENTE' | 'ADMIN';
	texto: string;
	criadaEm: string;
};

type Ouvinte = (evento: Evento) => void;

// Um único SUBSCRIBE no Redis por canal, e N ouvintes locais (uma aba aberta = um ouvinte).
const ouvintes = new Map<string, Set<Ouvinte>>();
let ligado = false;

function ligar() {
	if (ligado) return;
	ligado = true;
	subscriber.on('message', (canal, bruto) => {
		const set = ouvintes.get(canal);
		if (!set) return;
		let evento: Evento;
		try {
			evento = JSON.parse(bruto) as Evento;
		} catch {
			return;
		}
		for (const fn of set) fn(evento);
	});
}

export async function publicar(canal: string, evento: Evento) {
	await redis.publish(canal, JSON.stringify(evento));
}

export async function ouvir(canal: string, fn: Ouvinte): Promise<() => void> {
	ligar();
	let set = ouvintes.get(canal);
	if (!set) {
		set = new Set();
		ouvintes.set(canal, set);
		await subscriber.subscribe(canal);
	}
	set.add(fn);

	return () => {
		set.delete(fn);
		if (set.size === 0) {
			ouvintes.delete(canal);
			subscriber.unsubscribe(canal).catch(() => {});
		}
	};
}

/** Transforma um canal em uma resposta SSE. Envia "ping" a cada 25s para o proxy não fechar a conexão. */
export function respostaSSE(canal: string, request: Request) {
	const encoder = new TextEncoder();
	let parar = () => {};

	const stream = new ReadableStream({
		async start(controller) {
			const enviar = (linha: string) => {
				try {
					controller.enqueue(encoder.encode(linha));
				} catch {
					parar();
				}
			};
			const cancelar = await ouvir(canal, (ev) => enviar(`data: ${JSON.stringify(ev)}\n\n`));
			const ping = setInterval(() => enviar(`: ping\n\n`), 25_000);
			parar = () => {
				clearInterval(ping);
				cancelar();
			};
			request.signal.addEventListener('abort', () => {
				parar();
				try {
					controller.close();
				} catch {
					/* já fechado */
				}
			});
			enviar(`: conectado\n\n`);
		},
		cancel() {
			parar();
		}
	});

	return new Response(stream, {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			'X-Accel-Buffering': 'no'
		}
	});
}
