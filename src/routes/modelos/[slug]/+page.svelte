<script lang="ts">
	import Logo from '#lib/components/Logo.svelte';

	let { data } = $props();
	const m = $derived(data.modelo);

	let dispositivo = $state<'computador' | 'celular'>('computador');
</script>

<svelte:head><title>{m.nome} — Lume</title></svelte:head>

<header class="border-b border-linha bg-white">
	<div class="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-5 py-3.5">
		<Logo />
		<nav aria-label="Trilha" class="flex gap-2 text-[13px] text-neutral-600">
			<a href="/" class="hover:text-tinta">Início</a><span>/</span>
			<span class="font-semibold text-tinta">{m.nome}</span>
		</nav>
	</div>
</header>

<main class="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-4 pb-16">
	<section class="flex flex-wrap gap-8 bg-white p-6">
		<div class="flex min-w-0 grow-[999] basis-[560px] flex-col gap-3">
			<div class="flex items-center justify-between">
				<div class="flex border border-tinta" role="group" aria-label="Tamanho da prévia">
					{#each ['computador', 'celular'] as const as d (d)}
						<button
							onclick={() => (dispositivo = d)}
							aria-pressed={dispositivo === d}
							class={[
								'h-9 px-4 text-[13px] font-semibold capitalize',
								dispositivo === d ? 'bg-tinta text-white' : 'bg-white'
							]}
						>
							{d}
						</button>
					{/each}
				</div>
				<a
					href={data.previewUrl}
					target="_blank"
					rel="noopener"
					class="text-[13px] font-semibold underline"
				>
					Abrir prévia ao vivo ↗
				</a>
			</div>
			<div class="flex h-[520px] items-center justify-center bg-papel p-4">
				<iframe
					title="Prévia do modelo {m.nome}"
					src={data.previewUrl}
					loading="lazy"
					class={[
						'h-full border border-tinta bg-white transition-all duration-300',
						dispositivo === 'celular'
							? 'w-[390px] max-w-full rounded-3xl border-[6px] border-neutral-800'
							: 'w-full'
					]}
				></iframe>
			</div>
		</div>

		<div class="flex min-w-0 grow basis-[340px] flex-col gap-4">
			<div class="flex gap-1.5">
				{#if m.selo}<span class="selo">{m.selo}</span>{/if}
				<span class="border border-neutral-300 px-2 text-[11px] leading-5 text-neutral-600">
					{m.categoria}
				</span>
			</div>
			<h1 class="font-display text-3xl leading-tight font-bold tracking-tight">{m.nome}</h1>
			<p class="text-sm leading-relaxed text-neutral-600">{m.descricao}</p>
			<div class="flex flex-col gap-1.5 bg-papel p-4">
				<p class="flex items-baseline gap-2.5">
					<span class="text-[13px] text-neutral-600">A partir de</span>
					<span class="font-display text-3xl font-bold text-acento">{m.preco}</span>
				</p>
				{#if m.prazoDias}
					<p class="text-[13px] text-neutral-600">
						Prazo estimado: <strong class="text-tinta">{m.prazoDias} dias úteis</strong> após o envio
						do material
					</p>
				{/if}
			</div>
			<a href="/modelos/{m.slug}/pedido" class="btn-primario h-13 text-base">
				Escolher este modelo
			</a>
			<ul class="flex flex-wrap gap-4 border-t border-linha pt-3 text-xs text-neutral-600">
				<li><b class="text-acento">✓</b> Ajustes inclusos</li>
				<li><b class="text-acento">✓</b> Chat com a secretaria</li>
				<li><b class="text-acento">✓</b> Pagamento combinado</li>
			</ul>
		</div>
	</section>
</main>
