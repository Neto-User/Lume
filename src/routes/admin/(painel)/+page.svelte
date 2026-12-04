<script lang="ts">
	import { atualizarAoVivo } from '#lib/components/admin/eventos.svelte.ts';

	let { data } = $props();

	atualizarAoVivo();

	type Status = keyof typeof data.statusLabels;
	const ordem: Status[] = ['NOVO', 'EM_ANALISE', 'AGUARDANDO_MATERIAL', 'EM_PRODUCAO', 'ENTREGUE'];

	const corDoStatus: Record<string, string> = {
		NOVO: 'border-acento text-acento',
		EM_ANALISE: 'border-tinta text-tinta',
		AGUARDANDO_MATERIAL: 'border-amber-700 text-amber-800',
		EM_PRODUCAO: 'border-blue-800 text-blue-800',
		ENTREGUE: 'border-ok text-ok',
		CANCELADO: 'border-neutral-400 text-neutral-500'
	};

	const quando = (d: Date | string) =>
		new Date(d).toLocaleString('pt-BR', {
			day: '2-digit',
			month: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		});
</script>

<svelte:head><title>Pedidos — Painel Lume</title></svelte:head>

<header class="border-b border-linha bg-white px-6 py-3">
	<h1 class="text-lg font-bold">Pedidos</h1>
</header>

<div class="flex flex-col gap-4 p-6">
	<div class="grid grid-cols-2 gap-px border border-linha bg-linha sm:grid-cols-5">
		{#each ordem as s (s)}
			{@const ativo = data.filtro === s}
			<a
				href={ativo ? '/admin' : `/admin?status=${String(s)}`}
				aria-current={ativo ? 'true' : undefined}
				class={[
					'flex flex-col gap-1 px-4 py-3.5',
					ativo ? 'bg-tinta text-white' : 'bg-white hover:bg-papel'
				]}
			>
				<span class="text-xs font-semibold">{data.statusLabels[s]}</span>
				<span class="font-display text-3xl font-bold">{data.contagem[s] ?? 0}</span>
			</a>
		{/each}
	</div>

	<section class="overflow-x-auto bg-white">
		{#if data.lista.length === 0}
			<p class="p-10 text-center text-sm text-neutral-600">
				{data.filtro
					? 'Nenhum pedido com esse status.'
					: 'Nenhum pedido ainda. Eles aparecem aqui na hora em que chegam.'}
			</p>
		{:else}
			<table class="w-full min-w-[640px] text-left text-sm">
				<thead class="border-b border-linha text-xs text-neutral-600">
					<tr>
						<th class="px-4 py-3 font-semibold">Nº</th>
						<th class="px-4 py-3 font-semibold">Cliente</th>
						<th class="px-4 py-3 font-semibold">Modelo</th>
						<th class="px-4 py-3 font-semibold">Status</th>
						<th class="px-4 py-3 font-semibold">Recebido</th>
					</tr>
				</thead>
				<tbody>
					{#each data.lista as p (p.id)}
						<tr class="border-b border-neutral-100 hover:bg-papel">
							<td class="px-4 py-3 font-mono text-xs">#{String(p.numero).padStart(4, '0')}</td>
							<td class="px-4 py-3">
								<a href="/admin/pedidos/{p.id}" class="font-bold hover:underline">{p.nome}</a>
								<span class="block text-xs text-neutral-600">{p.empresa}</span>
							</td>
							<td class="px-4 py-3">{p.modelo.nome}</td>
							<td class="px-4 py-3">
								<span
									class={['border px-1.5 py-0.5 text-[11px] font-semibold', corDoStatus[p.status]]}
								>
									{data.statusLabels[p.status]}
								</span>
								{#if p.naoLidas > 0}
									<span
										class="ml-1.5 rounded-full bg-acento px-1.5 text-[11px] font-bold text-white"
										title="Mensagens não lidas"
									>
										{p.naoLidas}
									</span>
								{/if}
							</td>
							<td class="px-4 py-3 text-xs text-neutral-600">{quando(p.criadoEm)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</section>
</div>
