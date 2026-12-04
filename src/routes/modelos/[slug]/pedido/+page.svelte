<script lang="ts">
	import { enhance } from '$app/forms';
	import Logo from '#lib/components/Logo.svelte';

	let { data, form } = $props();
	const m = $derived(data.modelo);

	// Valores que voltam do servidor quando dá erro, para o cliente não perder o que digitou.
	const v = $derived((form?.valores ?? {}) as Record<string, string | string[] | undefined>);
	const erros = $derived((form?.erros ?? {}) as Record<string, string | undefined>);

	let enviando = $state(false);

	const cores = [
		{ hex: '#111111', nome: 'Preto' },
		{ hex: '#ffffff', nome: 'Branco' },
		{ hex: '#d4231a', nome: 'Vermelho' },
		{ hex: '#1f4e9a', nome: 'Azul' },
		{ hex: '#2f7a3e', nome: 'Verde' }
	];
	let cor = $state('');

	const planos = [
		{ id: 'BASICO', nome: 'Básico' },
		{ id: 'COMPLETO', nome: 'Completo' },
		{ id: 'PREMIUM', nome: 'Premium' }
	];
</script>

<svelte:head><title>Pedido — {m.nome}</title></svelte:head>

<header class="border-b border-linha bg-white">
	<div class="mx-auto flex max-w-6xl items-center gap-5 px-5 py-3.5">
		<Logo />
		<span class="border-l border-neutral-300 pl-5 text-lg font-bold">Fazer pedido</span>
	</div>
</header>

{#snippet erro(campo: string)}
	{#if erros[campo]}<span class="text-xs font-medium text-acento">{erros[campo]}</span>{/if}
{/snippet}

<main class="mx-auto max-w-6xl px-5 pt-4 pb-16">
	<form
		method="POST"
		use:enhance={() => {
			enviando = true;
			return async ({ update }) => {
				await update({ reset: false });
				enviando = false;
			};
		}}
		class="flex flex-wrap items-start gap-4"
	>
		<div class="flex min-w-0 grow-[999] basis-[560px] flex-col gap-3">
			{#if erros.geral}
				<p class="border border-acento bg-white p-4 text-sm font-semibold text-acento" role="alert">
					{erros.geral}
				</p>
			{/if}

			<!-- campo-isca contra robôs -->
			<input
				type="text"
				name="site_url"
				tabindex="-1"
				autocomplete="off"
				class="hidden"
				aria-hidden="true"
			/>

			<section class="flex flex-col gap-4 bg-white p-6">
				<h2 class="text-lg font-bold">1 · Seus dados</h2>
				<div class="grid gap-3.5 sm:grid-cols-2">
					<label class="rotulo">
						Nome completo *
						<input name="nome" required value={v.nome ?? ''} class="campo" autocomplete="name" />
						{@render erro('nome')}
					</label>
					<label class="rotulo">
						WhatsApp *
						<input
							name="whatsapp"
							required
							inputmode="tel"
							value={v.whatsapp ?? ''}
							placeholder="(77) 9 0000-0000"
							class="campo"
							autocomplete="tel"
						/>
						{@render erro('whatsapp')}
					</label>
					<label class="rotulo">
						E-mail
						<input
							name="email"
							type="email"
							value={v.email ?? ''}
							class="campo"
							autocomplete="email"
						/>
						{@render erro('email')}
					</label>
					<label class="rotulo">
						Cidade
						<input name="cidade" value={v.cidade ?? ''} class="campo" />
					</label>
				</div>
			</section>

			<section class="flex flex-col gap-4 bg-white p-6">
				<h2 class="text-lg font-bold">2 · Sobre o seu negócio</h2>
				<div class="grid gap-3.5 sm:grid-cols-2">
					<label class="rotulo">
						Nome da empresa *
						<input name="empresa" required value={v.empresa ?? ''} class="campo" />
						{@render erro('empresa')}
					</label>
					<label class="rotulo">
						Ramo
						<input
							name="ramo"
							value={v.ramo ?? ''}
							placeholder="Ex.: pizzaria, clínica…"
							class="campo"
						/>
					</label>
					<label class="rotulo">
						Prazo desejado
						<select name="prazoDesejado" class="campo">
							<option>Sem pressa</option>
							<option>Até 15 dias</option>
							<option>Urgente</option>
						</select>
					</label>
					<label class="flex items-center gap-2.5 self-end pb-3 text-sm">
						<input type="checkbox" name="temDominio" class="size-4 text-tinta" /> Já tenho domínio
					</label>
				</div>
				<label class="rotulo">
					O que o site precisa dizer? *
					<textarea
						name="briefing"
						required
						rows="5"
						class="campo"
						placeholder="Serviços, diferenciais, horários, endereço…">{v.briefing ?? ''}</textarea
					>
					{@render erro('briefing')}
				</label>
				<p class="text-xs text-neutral-600">
					Logo e fotos você envia pelo chat do pedido, logo depois de enviar.
				</p>
			</section>

			<section class="flex flex-col gap-4 bg-white p-6">
				<h2 class="text-lg font-bold">3 · Cor principal</h2>
				<div class="flex flex-wrap items-center gap-2.5">
					{#each cores as c (c.hex)}
						<button
							type="button"
							onclick={() => (cor = cor === c.hex ? '' : c.hex)}
							aria-pressed={cor === c.hex}
							aria-label={c.nome}
							style:background={c.hex}
							class={[
								'size-11 border border-neutral-400',
								cor === c.hex && 'ring-2 ring-tinta ring-offset-2'
							]}
						></button>
					{/each}
					<input type="hidden" name="corPrincipal" value={cor} />
					<span class="text-[13px] text-neutral-600">ou descreva no campo acima</span>
				</div>
			</section>
		</div>

		<aside
			class="flex min-w-0 grow basis-80 flex-col gap-3.5 border-t-4 border-tinta bg-white p-5 lg:sticky lg:top-4"
		>
			<p class="font-bold">Resumo do pedido</p>
			<div>
				<p class="text-sm font-bold">{m.nome}</p>
				<a href="/" class="text-xs underline">Trocar modelo</a>
			</div>
			<fieldset class="flex flex-col gap-2">
				<legend class="mb-2 text-[13px] font-bold">Plano</legend>
				{#each planos as p (p.id)}
					<label
						class="flex items-center gap-2.5 border border-neutral-300 p-3 text-sm has-checked:border-2 has-checked:border-tinta"
					>
						<input
							type="radio"
							name="plano"
							value={p.id}
							checked={(v.plano ?? 'COMPLETO') === p.id}
							class="text-tinta"
						/>
						{p.nome}
					</label>
				{/each}
			</fieldset>
			<fieldset class="flex flex-col gap-2 text-sm">
				<legend class="mb-2 text-[13px] font-bold">Adicionais</legend>
				<label class="flex gap-2.5">
					<input type="checkbox" name="adicionais" value="dominio" class="text-tinta" /> Registro de domínio
				</label>
				<label class="flex gap-2.5">
					<input type="checkbox" name="adicionais" value="logotipo" class="text-tinta" /> Criação de logotipo
				</label>
				<label class="flex gap-2.5">
					<input type="checkbox" name="adicionais" value="manutencao" class="text-tinta" /> Manutenção
					mensal
				</label>
			</fieldset>
			<div class="flex items-baseline justify-between border-t border-tinta pt-3">
				<span class="font-bold">A partir de</span>
				<span class="font-display text-2xl font-bold text-acento">{m.preco}</span>
			</div>
			<label class="flex items-start gap-2 text-xs text-neutral-600">
				<input type="checkbox" name="aceite" required class="mt-0.5 text-tinta" />
				Concordo que a secretaria entre em contato pelo chat e WhatsApp.
			</label>
			{@render erro('aceite')}
			<button class="btn-primario h-13 text-base" disabled={enviando}>
				{enviando ? 'Enviando…' : 'Enviar pedido'}
			</button>
			<p class="text-center text-xs text-neutral-600">
				Nada é cobrado agora. O valor final é combinado no chat.
			</p>
		</aside>
	</form>
</main>
