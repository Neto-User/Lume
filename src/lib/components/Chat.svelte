<script lang="ts">
	import { onMount, tick } from 'svelte';

	type Mensagem = { id: string; autor: 'CLIENTE' | 'ADMIN'; texto: string; criadaEm: string };

	let {
		mensagensIniciais,
		souAdmin,
		urlEnviar,
		urlEventos,
		nomeOutroLado,
		respostasRapidas = [],
		onStatus
	}: {
		mensagensIniciais: Mensagem[];
		souAdmin: boolean;
		urlEnviar: string;
		urlEventos: string;
		nomeOutroLado: string;
		respostasRapidas?: string[];
		onStatus?: (status: string) => void;
	} = $props();

	// Começa com o que veio do servidor; depois só cresce com o que chega em tempo real.
	// svelte-ignore state_referenced_locally
	let mensagens = $state<Mensagem[]>([...mensagensIniciais]);
	let texto = $state('');
	let erro = $state('');
	let enviando = $state(false);
	let conectado = $state(false);
	let lista: HTMLDivElement;

	const meuAutor = $derived(souAdmin ? 'ADMIN' : 'CLIENTE');

	function adicionar(m: Mensagem) {
		if (mensagens.some((x) => x.id === m.id)) return; // a mesma mensagem chega pelo POST e pelo SSE
		mensagens.push(m);
		void tick().then(() => lista?.scrollTo({ top: lista.scrollHeight, behavior: 'smooth' }));
	}

	async function enviar(conteudo: string) {
		const t = conteudo.trim();
		if (!t || enviando) return;
		enviando = true;
		erro = '';
		try {
			const res = await fetch(urlEnviar, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ texto: t })
			});
			const json = await res.json().catch(() => ({}));
			if (!res.ok) throw new Error(json?.error?.message ?? 'Não foi possível enviar.');
			adicionar(json.data);
			texto = '';
		} catch (e) {
			erro = (e as Error).message;
		} finally {
			enviando = false;
		}
	}

	onMount(() => {
		lista?.scrollTo({ top: lista.scrollHeight });
		// EventSource reconecta sozinho se a conexão cair.
		const es = new EventSource(urlEventos);
		es.onopen = () => (conectado = true);
		es.onerror = () => (conectado = false);
		es.onmessage = (ev) => {
			const evento = JSON.parse(ev.data);
			if (evento.tipo === 'mensagem') adicionar(evento.mensagem);
			if (evento.tipo === 'status') onStatus?.(evento.status);
		};
		return () => es.close();
	});

	const hora = (iso: string) =>
		new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
</script>

<section class="flex h-full min-h-[480px] flex-col bg-white" aria-label="Chat">
	<header class="flex items-center gap-2.5 border-b border-linha px-4 py-3">
		<span
			class="flex size-8 items-center justify-center rounded-full bg-tinta text-[13px] font-bold text-white"
		>
			{nomeOutroLado.charAt(0).toUpperCase()}
		</span>
		<div>
			<p class="text-sm font-bold">{nomeOutroLado}</p>
			<p class={['text-xs', conectado ? 'text-ok' : 'text-neutral-500']}>
				{conectado ? '● ao vivo' : '○ reconectando…'}
			</p>
		</div>
	</header>

	<div
		bind:this={lista}
		class="flex flex-1 flex-col gap-2.5 overflow-y-auto bg-neutral-50 p-4"
		aria-live="polite"
	>
		{#if mensagens.length === 0}
			<p class="m-auto max-w-60 text-center text-sm text-neutral-500">
				{souAdmin
					? 'Nenhuma mensagem ainda. Dê as boas-vindas ao cliente.'
					: 'Mande sua primeira mensagem. A secretaria responde por aqui.'}
			</p>
		{/if}
		{#each mensagens as m (m.id)}
			{@const minha = m.autor === meuAutor}
			<div class={['flex flex-col gap-0.5', minha ? 'items-end' : 'items-start']}>
				<p
					class={[
						'max-w-[80%] border px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap',
						minha ? 'border-tinta bg-tinta text-white' : 'border-linha bg-white'
					]}
				>
					{m.texto}
				</p>
				<span class="text-[11px] text-neutral-500">
					{minha ? 'Você' : nomeOutroLado} · {hora(m.criadaEm)}
				</span>
			</div>
		{/each}
	</div>

	{#if respostasRapidas.length}
		<div class="flex flex-wrap gap-1.5 border-t border-linha px-3 py-2">
			{#each respostasRapidas as r (r)}
				<button
					type="button"
					onclick={() => void enviar(r)}
					class="h-8 border border-neutral-300 px-2.5 text-xs hover:border-tinta"
				>
					{r}
				</button>
			{/each}
		</div>
	{/if}

	{#if erro}<p class="px-4 py-1.5 text-xs text-acento" role="alert">{erro}</p>{/if}

	<form
		class="flex border-t border-linha"
		onsubmit={(e) => {
			e.preventDefault();
			void enviar(texto);
		}}
	>
		<label for="msg" class="sr-only">Mensagem</label>
		<input
			id="msg"
			bind:value={texto}
			maxlength="2000"
			placeholder="Escreva uma mensagem…"
			class="h-12 min-w-0 flex-1 border-0 px-4 text-sm focus:ring-0"
		/>
		<button
			class="w-24 bg-tinta text-sm font-bold text-white disabled:opacity-50"
			disabled={enviando || !texto.trim()}
		>
			Enviar
		</button>
	</form>
</section>
