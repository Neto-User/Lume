<!--
  Marca do Lume: os chifres do rinoceronte são a ponta do iceberg (Antártida);
  a cabeça fica submersa e o olho é o cursor ▮, que pisca.
  Arquivos para usar fora do app: static/brand/
-->
<script lang="ts">
	let {
		href = '/',
		variante = 'claro',
		tamanho = 40,
		soSimbolo = false
	}: {
		href?: string;
		/** "claro" para fundo branco, "escuro" para fundo preto */
		variante?: 'claro' | 'escuro';
		/** Altura do símbolo em px; o nome acompanha a proporção */
		tamanho?: number;
		soSimbolo?: boolean;
	} = $props();

	const cores = $derived(
		variante === 'escuro'
			? { tinta: '#FFFFFF', gelo: '#2B3B45', fundo: '#0A0A0A' }
			: { tinta: '#0A0A0A', gelo: '#CFE3EE', fundo: '#FFFFFF' }
	);
	const fonte = $derived(Math.round(tamanho * 0.62));
</script>

<a {href} class="inline-flex items-center gap-2" aria-label="Lume — início">
	<svg width={tamanho} height={tamanho} viewBox="0 0 240 240" aria-hidden="true">
		<path d="M40 118 C44 82 58 50 88 30 C82 60 88 92 100 118 Z" fill={cores.tinta} />
		<path d="M112 118 C116 102 124 88 138 80 C135 96 138 108 144 118 Z" fill={cores.tinta} />
		<path d="M18 122 L222 122" stroke={cores.tinta} stroke-width="6" stroke-linecap="round" />
		<path
			d="M40 128 L206 128 C210 152 200 176 178 190 C150 204 100 204 70 196 C52 190 40 176 38 158 C37 146 38 137 40 128 Z"
			fill={cores.gelo}
		/>
		{#if tamanho >= 48}
			<path
				d="M58 128 L96 172 L74 197 M150 128 L186 174"
				stroke={cores.fundo}
				stroke-width="3"
				fill="none"
				stroke-linejoin="round"
			/>
		{/if}
		<rect class="lume-cursor" x="118" y="138" width="14" height="22" fill="#D4231A" />
	</svg>
	{#if !soSimbolo}
		<span
			class="flex items-end font-mono leading-[0.8] font-extrabold tracking-tighter"
			style:font-size="{fonte}px"
			style:color={cores.tinta}
			style:gap="{Math.max(1, fonte * 0.06)}px"
		>
			lume<span
				class="lume-cursor inline-block bg-acento"
				style:width="{fonte * 0.36}px"
				style:height="{fonte * 0.72}px"
				style:margin-bottom="{fonte * 0.04}px"
			></span>
		</span>
	{/if}
</a>

<style>
	@media (prefers-reduced-motion: no-preference) {
		.lume-cursor {
			animation: piscar 1.1s steps(1) infinite;
		}
	}
	@keyframes piscar {
		50%,
		100% {
			opacity: 0;
		}
	}
</style>
