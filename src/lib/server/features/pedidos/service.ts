import { randomBytes } from 'node:crypto';
import { db } from '../../platform/db.ts';
import { Erros } from '../../platform/errors.ts';
import { publicar } from '../../platform/realtime.ts';
import type { NovoPedido, Status } from './schema.ts';

/** Token do link do cliente: 24 bytes aleatórios, impossível de adivinhar. */
const novoToken = () => randomBytes(24).toString('base64url');

export async function criar(modeloId: string, dados: NovoPedido) {
	const { aceite: _aceite, email, corPrincipal, ...resto } = dados;
	const pedido = await db.pedido.create({
		data: {
			...resto,
			email: email || null,
			corPrincipal: corPrincipal || null,
			modeloId,
			token: novoToken()
		},
		select: { id: true, numero: true, token: true, nome: true }
	});

	// Avisa o painel da secretaria em tempo real. Se o Redis falhar, o pedido já foi salvo:
	// ela vê ao recarregar.
	publicar('admin', {
		tipo: 'pedido_novo',
		pedidoId: pedido.id,
		numero: pedido.numero,
		nome: pedido.nome
	}).catch(() => {});

	return pedido;
}

/** Visão do CLIENTE: só o que ele pode ver do próprio pedido. */
export async function buscarPorToken(token: string) {
	const pedido = await db.pedido.findUnique({
		where: { token },
		select: {
			id: true,
			numero: true,
			status: true,
			plano: true,
			nome: true,
			empresa: true,
			criadoEm: true,
			modelo: { select: { nome: true, slug: true } }
		}
	});
	if (!pedido) throw Erros.naoEncontrado('Pedido');
	return pedido;
}

/** Lista do painel, com quantidade de mensagens do cliente ainda não lidas. */
export async function listarParaPainel(status?: Status) {
	const pedidos = await db.pedido.findMany({
		where: status ? { status } : undefined,
		orderBy: { criadoEm: 'desc' },
		take: 200,
		select: {
			id: true,
			numero: true,
			status: true,
			nome: true,
			empresa: true,
			criadoEm: true,
			modelo: { select: { nome: true } },
			_count: { select: { mensagens: { where: { autor: 'CLIENTE', lidaEm: null } } } }
		}
	});
	return pedidos.map(({ _count, ...p }) => ({ ...p, naoLidas: _count.mensagens }));
}

export async function contarPorStatus() {
	const grupos = await db.pedido.groupBy({ by: ['status'], _count: { _all: true } });
	return Object.fromEntries(grupos.map((g) => [g.status, g._count._all])) as Partial<
		Record<Status, number>
	>;
}

/** Visão da SECRETARIA: tudo o que o cliente enviou. */
export async function detalheParaPainel(id: string) {
	const pedido = await db.pedido.findUnique({
		where: { id },
		include: { modelo: { select: { nome: true, slug: true } } }
	});
	if (!pedido) throw Erros.naoEncontrado('Pedido');
	return pedido;
}

export async function mudarStatus(id: string, status: Status) {
	await db.pedido.update({ where: { id }, data: { status } });
	publicar(`pedido:${id}`, { tipo: 'status', pedidoId: id, status }).catch(() => {});
}

export async function salvarChecklist(id: string, checklist: Record<string, boolean>) {
	await db.pedido.update({ where: { id }, data: { checklist } });
}
