import { z } from 'zod';

const texto = (max: number) => z.string().trim().max(max);

/** Validação do formulário de pedido. As mensagens já são as que o cliente vê. */
export const novoPedidoSchema = z.object({
	plano: z.enum(['BASICO', 'COMPLETO', 'PREMIUM']).default('COMPLETO'),
	nome: texto(120).min(2, 'Informe seu nome.'),
	whatsapp: z
		.string()
		.transform((v) => v.replace(/\D/g, ''))
		.pipe(z.string().min(10, 'WhatsApp inválido. Use DDD + número.').max(13)),
	email: z.union([z.literal(''), z.email('E-mail inválido.')]).optional(),
	cidade: texto(80).optional(),
	empresa: texto(120).min(2, 'Informe o nome da empresa.'),
	ramo: texto(60).optional(),
	temDominio: z.preprocess((v) => v === 'on' || v === 'true', z.boolean()),
	prazoDesejado: texto(40).optional(),
	briefing: texto(5000).min(
		10,
		'Conte um pouco do que o site precisa dizer (mínimo 10 caracteres).'
	),
	corPrincipal: z
		.string()
		.regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida.')
		.optional()
		.or(z.literal('')),
	adicionais: z.array(z.enum(['dominio', 'logotipo', 'manutencao'])).default([]),
	aceite: z.literal('on', { error: 'Marque que concorda em ser contatado.' })
});

export type NovoPedido = z.infer<typeof novoPedidoSchema>;

export const STATUS_LABEL = {
	NOVO: 'Novo',
	EM_ANALISE: 'Em análise',
	AGUARDANDO_MATERIAL: 'Aguardando material',
	EM_PRODUCAO: 'Em produção',
	ENTREGUE: 'Entregue',
	CANCELADO: 'Cancelado'
} as const;

export type Status = keyof typeof STATUS_LABEL;
export const statusSchema = z.enum(Object.keys(STATUS_LABEL) as [Status, ...Status[]]);

/** Converte FormData em objeto, juntando campos repetidos (checkbox múltiplo) em array. */
export function formParaObjeto(form: FormData) {
	const obj: Record<string, unknown> = {};
	for (const [k, v] of form) {
		if (typeof v !== 'string') continue;
		if (k === 'adicionais') ((obj[k] as string[]) ??= []).push(v);
		else obj[k] = v;
	}
	return obj;
}

/** Itens do checklist interno da secretaria. */
export const CHECKLIST = [
	{ id: 'dados', nome: 'Dados conferidos' },
	{ id: 'logo', nome: 'Logotipo em boa qualidade' },
	{ id: 'valor', nome: 'Valor combinado com o cliente' },
	{ id: 'pagamento', nome: 'Pagamento recebido' }
] as const;
