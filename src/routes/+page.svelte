<script lang="ts">
	import Logo from '#lib/components/Logo.svelte';

	let { data } = $props();

	let busca = $state('');
	let categoria = $state('Todos');

	const categorias = $derived(['Todos', ...new Set(data.modelos.map((m) => m.categoria))]);

	const visiveis = $derived(
		data.modelos.filter((m) => {
			const okCategoria = categoria === 'Todos' || m.categoria === categoria;
			const termo = busca.trim().toLowerCase();
			const okBusca =
				!termo ||
				m.nome.toLowerCase().includes(termo) ||
				m.categoria.toLowerCase().includes(termo) ||
				m.descricao.toLowerCase().includes(termo);
			return okCategoria && okBusca;
		})
	);

	const passos = [
		{ n: '1', t: 'Escolha o modelo', d: 'Veja funcionando antes' },
		{ n: '2', t: 'Preencha o pedido', d: 'Logo, cores, textos, prazo' },
		{ n: '3', t: 'Converse no chat', d: 'A secretaria acompanha tudo' }
	];
</script>

<svelte:head><title>Lume — modelos de site prontos para personalizar</title></svelte:head>

<header class="bg-white">
	<div class="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-5 pt-5 pb-3">
		<Logo />
		<form
			role="search"
			class="flex h-11 min-w-0 flex-1 basis-80 border-2 border-tinta"
			onsubmit={(e) => e.preventDefault()}
		>
			<label for="busca" class="sr-only">Buscar modelo</label>
			<input
				id="busca"
				bind:value={busca}
				placeholder="Busque por ramo: pizzaria, clínica, loja, igreja…"
				class="min-w-0 flex-1 border-0 px-4 text-sm focus:ring-0"
			/>
			<button class="w-28 bg-tinta font-bold text-white">Buscar</button>
		</form>
	</div>
	<nav
		class="mx-auto flex max-w-6xl gap-6 overflow-x-auto px-5 text-[15px] font-semibold"
		aria-label="Categorias"
	>
		{#each categorias as c (c)}
			<button
				onclick={() => (categoria = c)}
				aria-pressed={categoria === c}
				class={[
					'border-b-[3px] py-2.5 whitespace-nowrap',
					categoria === c ? 'border-acento' : 'border-transparent text-neutral-600 hover:text-tinta'
				]}
			>
				{c}
			</button>
		{/each}
	</nav>
</header>

<main class="mx-auto flex max-w-6xl flex-col gap-4 px-5 pt-4 pb-16">
	<section class="grid gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
		<div
			class="relative flex flex-col justify-between gap-6 overflow-hidden border border-tinta bg-white p-8 sm:p-12"
		>
			<div class="flex flex-col gap-3.5">
				<span class="self-start selo">MODELOS PRONTOS PARA PERSONALIZAR</span>
				<h1
					class="max-w-xl font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl"
				>
					Escolha o modelo. A gente deixa com a cara do seu negócio.
				</h1>
				<p class="max-w-lg text-neutral-600">
					Veja cada site funcionando, escolha o seu, preencha o pedido e acompanhe tudo pelo chat
					com a secretaria.
				</p>
			</div>
			<a href="#modelos" class="btn-primario self-start">Ver os modelos</a>
		</div>
		<div class="flex flex-col gap-3 bg-white p-5">
			<p class="text-sm font-bold">Como funciona</p>
			{#each passos as p (p.n)}
				<div class="flex gap-3">
					<span
						class="flex size-6 shrink-0 items-center justify-center bg-tinta text-xs font-bold text-white"
					>
						{p.n}
					</span>
					<div>
						<p class="text-[13px] font-semibold">{p.t}</p>
						<p class="text-xs text-neutral-600">{p.d}</p>
					</div>
				</div>
			{/each}
		</div>
	</section>

	<section id="modelos" class="flex flex-col gap-3">
		<div class="flex items-baseline gap-3 border-b-2 border-tinta pb-2.5">
			<h2 class="font-display text-2xl font-bold tracking-tight">Modelos disponíveis</h2>
			<span class="text-sm text-neutral-600">{visiveis.length} encontrado(s)</span>
		</div>

		{#if visiveis.length === 0}
			<p class="bg-white p-8 text-center text-neutral-600">
				Nenhum modelo encontrado para essa busca.
			</p>
		{:else}
			<div class="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
				{#each visiveis as m (m.id)}
					<a
						href="/modelos/{m.slug}"
						class="group flex flex-col border border-linha bg-white hover:border-tinta"
					>
						<div class="relative aspect-[4/3] overflow-hidden bg-papel">
							{#if m.miniatura}
								<img
									src={m.miniatura}
									alt=""
									loading="lazy"
									class="size-full object-cover transition duration-500 group-hover:scale-105"
								/>
							{/if}
							{#if m.selo}<span class="absolute top-0 left-0 selo">{m.selo}</span>{/if}
						</div>
						<div class="flex flex-1 flex-col gap-1.5 p-3">
							<p class="text-sm leading-snug font-bold">{m.nome}</p>
							<span
								class="self-start border border-neutral-300 px-1.5 text-[11px] text-neutral-600"
							>
								{m.categoria}
							</span>
							<div class="mt-auto flex items-baseline justify-between pt-1.5">
								<span class="font-extrabold text-acento">{m.preco}</span>
								<span class="text-xs font-bold underline">Escolher</span>
							</div>
						</div>
					</a>
				{/each}
			</div>
		{/if}
	</section>
</main>
