<script lang="ts">
	import { enhance } from '$app/forms';
	import Chat from '#lib/components/Chat.svelte';

	let { data, form } = $props();
	const p = $derived(data.pedido);
	const numero = $derived(String(p.numero).padStart(4, '0'));
	const whatsLink = $derived(`https://wa.me/55${p.whatsapp.replace(/^55/, '')}`);

	const quando = (d: Date | string) =>
		new Date(d).toLocaleString('pt-BR', {
			day: '2-digit',
			month: '2-digit',
			year: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
</script>

<svelte:head><title>#{numero} {p.nome} — Painel Lume</title></svelte:head>

<header
	class="flex flex-wrap items-center justify-between gap-3 border-b border-linha bg-white px-6 py-3"
>
	<div>
		<a href="/admin" class="text-xs text-neutral-600 hover:text-tinta">← Pedidos</a>
		<h1 class="text-lg font-bold">#{numero} · {p.nome}</h1>
	</div>
	<form method="POST" action="?/status" use:enhance class="flex items-center gap-2">
		<label for="status" class="text-xs font-semibold">Status</label>
		<select id="status" name="status" class="h-10 campo w-auto border-tinta" value={p.status}>
			{#each Object.entries(data.statusLabels) as [valor, nome] (valor)}
				<option value={valor}>{nome}</option>
			{/each}
		</select>
		<button class="btn-primario min-h-10">Salvar</button>
	</form>
</header>

{#if form?.ok}<p class="bg-ok/10 px-6 py-2 text-sm font-semibold text-ok" role="status">
		{form.ok}
	</p>{/if}
{#if form?.erro}<p class="px-6 py-2 text-sm font-semibold text-acento" role="alert">
		{form.erro}
	</p>{/if}

<div class="flex flex-wrap items-stretch gap-4 p-6">
	<section class="flex min-w-0 grow-[2] basis-[420px] flex-col gap-5 bg-white p-5 text-sm">
		<p class="text-xs text-neutral-600">Recebido em {quando(p.criadoEm)}</p>
		<dl class="grid grid-cols-2 gap-x-5 gap-y-3">
			<div>
				<dt class="text-xs text-neutral-600">Modelo</dt>
				<dd class="font-bold">{p.modelo.nome}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Plano</dt>
				<dd class="font-bold capitalize">{p.plano.toLowerCase()}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">WhatsApp</dt>
				<dd>
					<a href={whatsLink} target="_blank" rel="noopener" class="font-bold underline">
						{p.whatsapp}
					</a>
				</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">E-mail</dt>
				<dd class="font-bold break-all">{p.email ?? '—'}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Empresa</dt>
				<dd class="font-bold">{p.empresa}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Ramo · Cidade</dt>
				<dd class="font-bold">{p.ramo ?? '—'} · {p.cidade ?? '—'}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Prazo desejado</dt>
				<dd class="font-bold">{p.prazoDesejado ?? '—'}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Domínio</dt>
				<dd class="font-bold">{p.temDominio ? 'Já tem' : 'Não tem'}</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Cor principal</dt>
				<dd class="flex items-center gap-2 font-bold">
					{#if p.corPrincipal}<span
							class="size-4 border border-neutral-400"
							style:background={p.corPrincipal}
						></span>{/if}
					{p.corPrincipal ?? '—'}
				</dd>
			</div>
			<div>
				<dt class="text-xs text-neutral-600">Adicionais</dt>
				<dd class="font-bold">{p.adicionais.join(', ') || '—'}</dd>
			</div>
		</dl>
		<div class="bg-papel p-3.5">
			<p class="mb-1 text-xs text-neutral-600">Briefing do cliente</p>
			<p class="whitespace-pre-wrap">{p.briefing}</p>
		</div>

		<form method="POST" action="?/checklist" use:enhance class="flex flex-col gap-2">
			<p class="text-xs text-neutral-600">Checklist da secretaria</p>
			{#each data.checklistItens as item (item.id)}
				<label class="flex items-center gap-2">
					<input
						type="checkbox"
						name={item.id}
						checked={data.checklist[item.id] ?? false}
						class="text-tinta"
					/>
					{item.nome}
				</label>
			{/each}
			<button class="mt-1 btn-secundario min-h-9 self-start">Salvar checklist</button>
		</form>
	</section>

	<div class="min-w-0 grow basis-[340px]">
		{#key p.id}
			<Chat
				mensagensIniciais={data.mensagens}
				souAdmin
				nomeOutroLado={p.nome}
				urlEnviar="/api/admin/pedidos/{p.id}/mensagens"
				urlEventos="/api/admin/pedidos/{p.id}/eventos"
				respostasRapidas={[
					'Recebi seu pedido!',
					'Pode enviar o logotipo?',
					'Seu site entrou em produção.'
				]}
			/>
		{/key}
	</div>
</div>
