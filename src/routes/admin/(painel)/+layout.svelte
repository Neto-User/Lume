<script lang="ts">
	import { page } from '$app/state';

	let { data, children } = $props();

	const menu = [{ href: '/admin', nome: 'Pedidos' }];
</script>

<div class="flex min-h-screen flex-wrap">
	<nav
		aria-label="Menu do painel"
		class="flex max-w-full shrink-0 grow basis-56 flex-col gap-1 bg-tinta py-5 text-white md:grow-0"
	>
		<div class="mb-2 flex items-center gap-2.5 border-b border-neutral-800 px-5 pb-5">
			<span
				class="flex size-8 items-center justify-center bg-white font-display font-bold text-tinta"
			>
				L
			</span>
			<span class="font-display font-bold">Painel<span class="text-acento">.</span></span>
		</div>
		{#each menu as item (item.href)}
			{@const ativo =
				page.url.pathname === item.href || page.url.pathname.startsWith('/admin/pedidos')}
			<a
				href={item.href}
				class={[
					'border-l-[3px] px-5 py-2.5 text-sm font-medium',
					ativo
						? 'border-acento bg-neutral-800'
						: 'border-transparent text-neutral-400 hover:text-white'
				]}
			>
				{item.nome}
			</a>
		{/each}
		<form method="POST" action="/admin/logout" class="mt-auto px-5 pt-6">
			<p class="mb-2 truncate text-xs text-neutral-400">{data.admin.email}</p>
			<button class="text-sm font-semibold text-neutral-300 hover:text-white">Sair</button>
		</form>
	</nav>
	<div class="min-w-0 grow-[999] basis-[700px]">
		{@render children()}
	</div>
</div>
