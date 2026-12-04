import { z } from 'zod';
import { db } from '../../platform/db.ts';
import { Erros } from '../../platform/errors.ts';
import { publicar, type MensagemEvento } from '../../platform/realtime.ts';

export const mensagemSchema = z.object({
	texto: z.string().trim().min(1, 'Escreva uma mensagem.').max(2000, 'Mensagem muito longa.')
});

type Autor = 'CLIENTE' | 'ADMIN';

const paraEvento = (m: {
	id: string;
	autor: Autor;
	texto: string;
	criadaEm: Date;
}): MensagemEvento => ({
	id: m.id,
	autor: m.autor,
	texto: m.texto,
	criadaEm: m.criadaEm.toISOString()
});

export async function listar(pedidoId: string) {
	const msgs = await db.mensagem.findMany({
		where: { pedidoId },
		orderBy: { criadaEm: 'asc' },
		take: 500,
		select: { id: true, autor: true, texto: true, criadaEm: true }
	});
	return msgs.map(paraEvento);
}

/**
 * Salva no banco PRIMEIRO e só depois publica no Redis.
 * Assim, se o tempo real falhar, a mensagem não se perde: aparece ao recarregar.
 */
export async function enviar(pedidoId: string, autor: Autor, corpo: unknown) {
	const parse = mensagemSchema.safeParse(corpo);
	if (!parse.success) throw Erros.invalido(parse.error.issues[0].message);

	const msg = await db.mensagem.create({
		data: { pedidoId, autor, texto: parse.data.texto },
		select: { id: true, autor: true, texto: true, criadaEm: true }
	});
	const evento = paraEvento(msg);

	await Promise.allSettled([
		publicar(`pedido:${pedidoId}`, { tipo: 'mensagem', pedidoId, mensagem: evento }),
		autor === 'CLIENTE'
			? publicar('admin', { tipo: 'mensagem', pedidoId, mensagem: evento })
			: Promise.resolve()
	]);
	return evento;
}

/** Marca como lidas as mensagens que o OUTRO lado mandou. */
export async function marcarLidas(pedidoId: string, quemLeu: Autor) {
	const autorDoOutroLado: Autor = quemLeu === 'ADMIN' ? 'CLIENTE' : 'ADMIN';
	await db.mensagem.updateMany({
		where: { pedidoId, autor: autorDoOutroLado, lidaEm: null },
		data: { lidaEm: new Date() }
	});
}
