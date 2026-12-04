<script lang="ts">
	import { page } from '$app/state';
	import Logo from '#lib/components/Logo.svelte';
</script>

<svelte:head><title>{page.status} — Lume</title></svelte:head>

<main class="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
	<Logo tamanho={64} />
	<p class="font-display text-7xl font-bold">{page.status}</p>
	<p class="max-w-sm text-neutral-600">
		{page.status === 404
			? 'Não encontramos essa página.'
			: (page.error?.message ?? 'Algo deu errado.')}
	</p>
	<a href="/" class="btn-primario">Voltar ao catálogo</a>
</main>
