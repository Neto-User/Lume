<!--
  Hero da vitrine: céu da Antártida com aurora austral ("lume" = luz) feita só com CSS,
  e os modelos de site subindo da parte de baixo, para o cliente ver na hora o que compra.
  Para trocar o fundo por um vídeo depois, substitua só o bloco <div class="ceu">.
-->
<script lang="ts">
	type ModeloHero = {
		id: string;
		slug: string;
		nome: string;
		categoria: string;
		miniatura: string | null;
	};

	let { modelos }: { modelos: ModeloHero[] } = $props();

	// Até 3 cards; o do meio fica um pouco mais alto.
	const cards = $derived(modelos.slice(0, 3));
</script>

<section
	class="relative isolate overflow-hidden rounded-[28px] bg-[#04070b] text-white"
	aria-labelledby="hero-titulo"
>
	<div class="ceu" aria-hidden="true">
		<div class="estrelas"></div>
		<div class="aurora">
			<span class="faixa f1"></span>
			<span class="faixa f2"></span>
			<span class="faixa f3"></span>
			<span class="faixa f4"></span>
		</div>
		<div class="horizonte"></div>
	</div>

	<div class="relative flex flex-col items-center px-5 pt-16 text-center sm:pt-24">
		<span
			class="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur"
		>
			<span class="size-2 rounded-full bg-[#5ef2c2]"></span>
			Modelos prontos para personalizar
		</span>

		<p
			class="mt-8 font-display text-lg font-bold tracking-tight text-[#7cf5c9] uppercase sm:text-2xl"
		>
			Menos espera
		</p>
		<h1
			id="hero-titulo"
			class="font-display text-[3.4rem] leading-[0.85] font-bold tracking-tighter uppercase sm:text-8xl lg:text-[9rem]"
		>
			Seu site<br />no ar
		</h1>

		<p class="mt-7 max-w-xl text-base text-white/80 sm:text-lg">
			Escolha um modelo, veja funcionando e a gente deixa com a cara do seu negócio. Você acompanha
			tudo pelo chat com a secretaria.
		</p>

		<div class="mt-8 flex flex-wrap justify-center gap-3">
			<a
				href="#modelos"
				class="group inline-flex h-12 items-center gap-3 rounded-full bg-white pr-1.5 pl-6 font-bold text-tinta"
			>
				Ver os modelos
				<span
					class="flex size-9 items-center justify-center rounded-full bg-tinta text-white transition group-hover:translate-x-0.5"
					aria-hidden="true"
				>
					→
				</span>
			</a>
			<a
				href="#como-funciona"
				class="inline-flex h-12 items-center rounded-full border border-white/30 px-6 font-semibold hover:bg-white/10"
			>
				Como funciona
			</a>
		</div>

		{#if cards.length}
			<!-- Os cards passam da borda de baixo de propósito: dá a sensação de "tem mais aqui". -->
			<div class="mt-14 -mb-24 flex w-full max-w-4xl items-end justify-center gap-4 sm:-mb-20">
				{#each cards as m, i (m.id)}
					<a
						href="/modelos/{m.slug}"
						class={[
							'card-modelo flex min-w-0 flex-1 flex-col overflow-hidden rounded-t-2xl border border-white/15 bg-white text-left text-tinta shadow-2xl',
							cards.length === 3 && i === 1 ? 'h-72' : 'h-60',
							i === 0 ? '' : 'hidden sm:flex'
						]}
						style:--atraso="{i * 120}ms"
					>
						<div class="flex items-center gap-1.5 border-b border-linha px-3 py-2">
							<span class="size-2 rounded-full bg-neutral-300"></span>
							<span class="size-2 rounded-full bg-neutral-300"></span>
							<span class="size-2 rounded-full bg-neutral-300"></span>
							<span class="ml-2 truncate text-[11px] text-neutral-500">{m.categoria}</span>
						</div>
						<div class="relative flex-1 overflow-hidden bg-[#0b1218]">
							{#if m.miniatura}
								<img src={m.miniatura} alt="" class="size-full object-cover object-top" />
							{:else}
								<div class="flex size-full flex-col justify-end gap-2 p-4 text-white">
									<span class="h-2 w-1/3 rounded bg-white/30"></span>
									<span class="font-display text-xl leading-tight font-bold">{m.nome}</span>
									<span class="h-6 w-20 rounded-full bg-white"></span>
								</div>
							{/if}
						</div>
						<span class="px-3 py-2 text-sm font-bold">{m.nome}</span>
					</a>
				{/each}
			</div>
		{:else}
			<div class="h-20"></div>
		{/if}
	</div>
</section>

<style>
	.ceu {
		position: absolute;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}

	/* Estrelas fixas (sem piscar), desenhadas com pontos de gradiente. */
	.estrelas {
		position: absolute;
		inset: 0;
		opacity: 0.55;
		background-image:
			radial-gradient(1px 1px at 12% 18%, #fff, transparent),
			radial-gradient(1px 1px at 28% 8%, #fff, transparent),
			radial-gradient(1.5px 1.5px at 46% 22%, #fff, transparent),
			radial-gradient(1px 1px at 63% 12%, #fff, transparent),
			radial-gradient(1px 1px at 78% 26%, #fff, transparent),
			radial-gradient(1.5px 1.5px at 90% 9%, #fff, transparent),
			radial-gradient(1px 1px at 8% 40%, #fff, transparent),
			radial-gradient(1px 1px at 55% 38%, #fff, transparent),
			radial-gradient(1px 1px at 84% 44%, #fff, transparent),
			radial-gradient(1px 1px at 35% 34%, #fff, transparent);
	}

	/* Aurora: manchas de cor desfocadas que se misturam (screen) e derivam devagar. */
	.aurora {
		position: absolute;
		inset: -20% -15% 25%;
		filter: blur(60px) saturate(140%);
	}
	.faixa {
		position: absolute;
		border-radius: 9999px;
		mix-blend-mode: screen;
		will-change: transform;
	}
	.f1 {
		width: 75%;
		height: 32%;
		left: -10%;
		top: 18%;
		background: radial-gradient(closest-side, rgb(34 240 180 / 0.85), transparent);
		transform: rotate(-12deg);
		animation: deriva-a 18s ease-in-out infinite alternate;
	}
	.f2 {
		width: 65%;
		height: 30%;
		right: -12%;
		top: 10%;
		background: radial-gradient(closest-side, rgb(47 128 237 / 0.75), transparent);
		transform: rotate(10deg);
		animation: deriva-b 22s ease-in-out infinite alternate;
	}
	.f3 {
		width: 50%;
		height: 26%;
		left: 28%;
		top: 32%;
		background: radial-gradient(closest-side, rgb(139 92 246 / 0.6), transparent);
		animation: deriva-c 26s ease-in-out infinite alternate;
	}
	.f4 {
		width: 40%;
		height: 18%;
		left: 10%;
		top: 46%;
		background: radial-gradient(closest-side, rgb(94 242 194 / 0.45), transparent);
		animation: deriva-b 30s ease-in-out infinite alternate-reverse;
	}

	/* Linha do horizonte: escurece a parte de baixo para os cards e o texto respirarem. */
	.horizonte {
		position: absolute;
		inset: auto 0 0;
		height: 45%;
		background: linear-gradient(to bottom, transparent, #04070b 70%);
	}

	@keyframes deriva-a {
		to {
			transform: translate(12%, 6%) rotate(-4deg) scale(1.1);
		}
	}
	@keyframes deriva-b {
		to {
			transform: translate(-10%, 8%) rotate(4deg) scale(1.15);
		}
	}
	@keyframes deriva-c {
		to {
			transform: translate(8%, -10%) scale(1.25);
		}
	}

	/* Os cards sobem uma vez ao abrir a página. */
	.card-modelo {
		animation: subir 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) var(--atraso) both;
		transition: transform 0.3s;
	}
	.card-modelo:hover {
		transform: translateY(-6px);
	}
	@keyframes subir {
		from {
			opacity: 0;
			transform: translateY(60px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.faixa,
		.card-modelo {
			animation: none;
		}
	}
</style>
