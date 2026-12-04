<script lang="ts">
	import Chat from '#lib/components/Chat.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { page } from '$app/state';

	let { data } = $props();
	const token = $derived(page.params.token);

	// svelte-ignore state_referenced_locally
	let status = $state(data.pedido.status as string);
	const numero = $derived(String(data.pedido.numero).padStart(4, '0'));
	const label = $derived(data.statusLabels[status as keyof typeof data.statusLabels] ?? status);
</script>

<svelte:head>
	<title>Pedido #{numero} — Lume</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<header class="border-b border-linha bg-white">
	<div class="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-3.5">
		<Logo />
		<span class="text-sm font-semibold">Pedido #{numero}</span>
	</div>
</header>

<main class="mx-auto flex max-w-4xl flex-col gap-3 px-5 pt-4 pb-10">
	{#if data.novo}
		<div class="flex flex-col gap-1 border-l-4 border-ok bg-white p-4" role="status">
			<p class="font-bold">Pedido enviado!</p>
			<p class="text-sm text-neutral-600">
				Guarde este link: é por ele que você acompanha o pedido e conversa com a secretaria.
			</p>
		</div>
	{/if}

	<div class="flex flex-wrap items-center gap-3 bg-white p-4">
		<span class="h-10 w-14 shrink-0 bg-tinta"></span>
		<div class="min-w-0 flex-1">
			<p class="text-sm font-bold">{data.pedido.modelo.nome}</p>
			<p class="text-xs text-neutral-600">
				{data.pedido.empresa} · Plano {data.pedido.plano.toLowerCase()}
			</p>
		</div>
		<span class="border border-tinta px-2 py-0.5 text-xs font-bold">{label}</span>
	</div>

	<div class="h-[70vh]">
		<Chat
			mensagensIniciais={data.mensagens}
			souAdmin={false}
			nomeOutroLado="Secretaria"
			urlEnviar="/api/pedido/{token}/mensagens"
			urlEventos="/api/pedido/{token}/eventos"
			respostasRapidas={['Qual o prazo?', 'Como faço o pagamento?', 'Vou enviar o logotipo']}
			onStatus={(s) => (status = s)}
		/>
	</div>
</main>
