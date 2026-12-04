<script lang="ts">
	import { enhance } from '$app/forms';
	import Logo from '#lib/components/Logo.svelte';

	let { form } = $props();
</script>

<svelte:head><title>Entrar — Painel Lume</title></svelte:head>

<main class="flex min-h-screen items-center justify-center p-5">
	<form
		method="POST"
		use:enhance
		class="flex w-full max-w-sm flex-col gap-4 border-t-4 border-tinta bg-white p-8"
	>
		<Logo href="/admin/login" />
		<h1 class="text-xl font-bold">Painel da secretaria</h1>
		{#if form?.erro}<p class="text-sm font-semibold text-acento" role="alert">{form.erro}</p>{/if}
		<label class="rotulo">
			E-mail
			<input
				name="email"
				type="email"
				required
				autocomplete="username"
				value={form?.email ?? ''}
				class="h-11 campo"
			/>
		</label>
		<label class="rotulo">
			Senha
			<input
				name="senha"
				type="password"
				required
				autocomplete="current-password"
				class="h-11 campo"
			/>
		</label>
		<button class="btn-primario">Entrar</button>
	</form>
</main>
