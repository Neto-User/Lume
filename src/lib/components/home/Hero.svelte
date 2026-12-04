<!--
  Hero "do rabisco ao site": um quadro branco com o rascunho de um site feito à caneta.
  Ao rolar a página, o rabisco vira o modelo pronto (um print real do modelo), no mesmo lugar.
  No canto, a ponta do iceberg da logo (os chifres do rinoceronte) com o balão "me conta sua ideia!".

  Movimento (só em telas a partir de 768px e para quem não pediu "reduzir movimento"):
  - o traço se desenha UMA vez ao abrir;
  - a troca rabisco → site acompanha a rolagem.
  No celular tudo aparece parado; o botão "Ver pronto" faz a troca.

  O rascunho foi desenhado em cima do print 1040×720 do modelo: cada caixa do rabisco cai
  em cima da parte correspondente do site (logo, título, botão, foto, cards).
-->
<script lang="ts">
	import { onMount } from 'svelte';

	let {
		imagemPronta,
		modeloSlug,
		modeloNome
	}: {
		/** Print do modelo pronto, na proporção 1040×720 */
		imagemPronta: string;
		modeloSlug: string;
		modeloNome: string;
	} = $props();

	let quadro: HTMLDivElement;
	let telaGrande = $state(false);
	let progressoRolagem = $state(0);
	/** Quando a pessoa usa o botão, ele manda até ela rolar de novo. */
	let forcado = $state<number | null>(null);
	const p = $derived(forcado ?? (telaGrande ? progressoRolagem : 0));
	const pronto = $derived(p > 0.5);

	onMount(() => {
		const midia = matchMedia('(min-width: 768px) and (prefers-reduced-motion: no-preference)');
		let pedido = 0;

		const medir = () => {
			pedido = 0;
			const bruto = window.scrollY / ((quadro?.offsetHeight ?? 400) * 0.7);
			// Encosta em 0 e 1 nas pontas para não ficar "quase pronto".
			progressoRolagem = bruto < 0.04 ? 0 : bruto > 0.94 ? 1 : bruto;
		};
		const aoRolar = () => {
			if (!telaGrande) return;
			forcado = null;
			if (!pedido) pedido = requestAnimationFrame(medir);
		};
		const aoMudarTela = () => {
			telaGrande = midia.matches;
			medir();
		};

		aoMudarTela();
		midia.addEventListener('change', aoMudarTela);
		window.addEventListener('scroll', aoRolar, { passive: true });
		return () => {
			midia.removeEventListener('change', aoMudarTela);
			window.removeEventListener('scroll', aoRolar);
			cancelAnimationFrame(pedido);
		};
	});

	const alternar = () => (forcado = pronto ? 0 : 1);

	// Área do "site" dentro do quadro (mesmo retângulo do SVG 720×480: x 40–560, y 40–400).
	const area = {
		esq: (40 / 720) * 100,
		topo: (40 / 480) * 100,
		larg: (520 / 720) * 100,
		alt: (360 / 480) * 100
	};
</script>

<section
	class="quadro-branco relative overflow-hidden rounded-2xl border-2 border-tinta bg-white"
	aria-labelledby="hero-titulo"
>
	<div
		class="grid items-center gap-8 p-5 sm:p-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-6 lg:py-12 lg:pr-10 lg:pl-14"
	>
		<div class="flex flex-col items-start gap-5">
			<p class="font-mono text-[15px] font-medium text-neutral-600 sm:text-lg">
				sua ideia + nosso modelo =
			</p>
			<h1
				id="hero-titulo"
				class="font-display text-[3.5rem] leading-[0.88] font-bold tracking-tighter uppercase sm:text-7xl xl:text-[5.75rem]"
			>
				Seu site<br />
				<span class="relative inline-block">
					no ar
					<svg
						class="absolute -bottom-3 left-0 h-4 w-full overflow-visible"
						viewBox="0 0 200 16"
						preserveAspectRatio="none"
						aria-hidden="true"
					>
						<path
							class="traco sublinhado"
							pathLength="1"
							d="M3 10 C50 4 110 14 197 6"
							style:--atraso="0.9s"
						/>
					</svg>
				</span><span class="ml-2 inline-block h-[0.68em] w-[0.26em] bg-acento"></span>
			</h1>
			<p class="mt-1 max-w-md text-[15px] leading-relaxed text-neutral-700 sm:text-[17px]">
				Escolha um modelo, conte sua ideia e a gente transforma no site do seu negócio. Você
				acompanha tudo pelo chat com a secretaria.
			</p>
			<div class="flex w-full flex-wrap gap-3 sm:w-auto">
				<a href="#modelos" class="btn-primario h-12 flex-1 whitespace-nowrap sm:flex-none">
					Ver os modelos →
				</a>
				<a href="#como-funciona" class="btn-secundario h-12 whitespace-nowrap">Como funciona</a>
			</div>
		</div>

		<div class="flex flex-col gap-3">
			<div bind:this={quadro} class="relative -mx-2 aspect-[720/480] sm:mx-0">
				<!-- 1. O rabisco do site -->
				<svg class="absolute inset-0 size-full" viewBox="0 0 720 480" aria-hidden="true">
					<g class="caneta-preta">
						<path
							class="traco"
							pathLength="1"
							d="M40 42 C200 38 400 44 560 40 C562 160 558 280 561 400 C400 404 200 398 39 402 C42 280 38 160 40 42 Z"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="0.3s"
							d="M66 50 C90 48 120 50 140 49 C141 57 140 63 141 69 C118 71 90 69 66 70 C65 63 66 56 66 50 Z"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="0.4s"
							d="M440 59 C452 57 462 60 470 58 M482 59 C494 57 502 60 510 58 M520 59 C526 58 532 60 536 58"
						/>
						<path
							class="traco grosso"
							pathLength="1"
							style:--atraso="0.5s"
							d="M71 140 C130 136 210 143 270 139"
						/>
						<path
							class="traco grosso"
							pathLength="1"
							style:--atraso="0.6s"
							d="M71 172 C140 168 230 175 300 171"
						/>
						<path
							class="traco grosso"
							pathLength="1"
							style:--atraso="0.7s"
							d="M71 204 C100 201 140 206 172 203"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="0.8s"
							d="M71 236 C110 234 140 237 172 235 C173 244 172 254 173 262 C140 264 110 262 71 263 C70 254 72 244 71 236 Z"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="0.85s"
							d="M352 98 C400 96 480 99 528 97 C530 160 527 220 529 283 C480 285 400 283 352 284 C350 220 353 160 352 98 Z"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="0.95s"
							d="M356 102 L524 279 M524 102 L356 279"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="1s"
							d="M71 312 C110 310 180 313 217 311 C218 332 217 354 218 374 C180 376 110 374 72 375 C70 354 72 332 71 312 Z M227 312 C270 310 330 313 373 311 C374 332 373 354 374 374 C330 376 270 374 228 375 C226 354 228 332 227 312 Z M383 312 C430 310 490 313 529 311 C530 332 529 354 530 374 C490 376 430 374 384 375 C382 354 384 332 383 312 Z"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="1.05s"
							d="M88 336 C120 334 160 337 190 335 M244 336 C276 334 316 337 346 335 M400 336 C432 334 472 337 502 335"
						/>
					</g>
					<text x="80" y="65" class="caneta" font-size="17">LOGO</text>
				</svg>

				<!-- 2. O site pronto, revelado da esquerda para a direita -->
				<img
					src={imagemPronta}
					alt="Prévia do modelo {modeloNome}"
					class="absolute object-cover"
					style:left="{area.esq}%"
					style:top="{area.topo}%"
					style:width="{area.larg}%"
					style:height="{area.alt}%"
					style:clip-path="inset(0 {(1 - p) * 100}% 0 0)"
					style:transition={forcado === null ? 'none' : 'clip-path 0.7s ease'}
				/>
				{#if p > 0.02 && p < 0.96}
					<span
						class="absolute w-1 -translate-x-1/2 rounded-full bg-acento"
						style:left="{area.esq + area.larg * p}%"
						style:top="{area.topo - 2}%"
						style:height="{area.alt + 4}%"
						aria-hidden="true"
					></span>
				{/if}

				<!-- 3. Anotações e a ponta do iceberg, sempre por cima -->
				<svg class="absolute inset-0 size-full" viewBox="0 0 720 480" aria-hidden="true">
					<g class="caneta-vermelha">
						<path
							class="traco"
							pathLength="1"
							style:--atraso="1.2s"
							d="M60 250 C58 230 110 226 160 228 C192 230 188 264 150 270 C108 275 62 268 64 251"
						/>
						<path
							class="traco"
							pathLength="1"
							style:--atraso="1.3s"
							d="M222 444 C222 410 223 360 222 290 C220 276 200 268 180 266 M180 266 L190 260 M180 266 L189 273"
						/>
						<g class="max-md:hidden">
							<path
								class="traco"
								pathLength="1"
								style:--atraso="1.1s"
								d="M152 24 C136 24 126 30 121 44 M121 44 L118 34 M121 44 L130 39"
							/>
							<path
								class="traco"
								pathLength="1"
								style:--atraso="1.4s"
								d="M630 168 C620 190 590 196 536 190 M536 190 L546 184 M536 190 L545 197"
							/>
							<path
								class="traco"
								pathLength="1"
								style:--atraso="1.45s"
								d="M376 30 C350 40 316 70 304 126 M304 126 L299 115 M304 126 L311 116"
							/>
						</g>
					</g>
					<text x="232" y="455" class="caneta anotacao-whats">vira o seu WhatsApp</text>
					<g class="max-md:hidden">
						<text x="158" y="28" class="caneta" font-size="22">a sua logo</text>
						<text x="382" y="28" class="caneta" font-size="22">o seu texto</text>
						<text x="588" y="160" class="caneta" font-size="22">a sua foto</text>
						<path
							class="caneta-preta"
							d="M586 250 C610 244 690 244 712 252 C716 272 714 296 710 312 C690 316 640 316 622 312 L606 328 L608 310 C596 308 586 304 584 296 C582 280 582 262 586 250 Z"
							fill="#fff"
						/>
						<text x="600" y="276" class="caneta" font-size="19">me conta</text>
						<text x="600" y="298" class="caneta" font-size="19">sua ideia!</text>
					</g>

					<!-- a ponta do iceberg: os chifres da logo, só no contorno, e a cabeça submersa -->
					<g transform="translate(560 330) scale(0.62)" class="iceberg">
						<path d="M40 118 C44 82 58 50 88 30 C82 60 88 92 100 118 Z" />
						<path d="M112 118 C116 102 124 88 138 80 C135 96 138 108 144 118 Z" />
						<path class="agua" d="M6 123 C40 118 70 127 110 122 C150 117 190 127 232 121" />
						<path
							class="submerso"
							d="M40 132 C38 150 44 176 70 192 C100 206 150 204 178 190 C200 176 210 152 206 132"
						/>
						<rect x="118" y="142" width="14" height="22" fill="#D4231A" stroke="none" />
					</g>
				</svg>
			</div>

			<div class="flex flex-wrap items-center justify-between gap-3">
				<p class="caneta text-xl text-neutral-600">
					{#if pronto}pronto: {modeloNome}{:else if telaGrande}role a página e veja o rabisco virar
						site ↓{:else}toque e veja o rabisco virar site{/if}
				</p>
				<div class="flex gap-2">
					<button type="button" onclick={alternar} class="btn-secundario min-h-11 px-4">
						{pronto ? 'Ver o rabisco' : 'Ver pronto'}
					</button>
					<a href="/modelos/{modeloSlug}" class="btn-secundario min-h-11 px-4 max-sm:hidden">
						Abrir modelo
					</a>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	/* Pontinhos de quadro branco no fundo */
	.quadro-branco {
		background-image: radial-gradient(rgb(10 10 10 / 0.1) 1px, transparent 1px);
		background-size: 22px 22px;
	}

	.caneta {
		font-family: 'Caveat', 'Comic Sans MS', cursive;
		font-weight: 700;
		fill: #0a0a0a;
	}
	.anotacao-whats {
		font-size: 22px;
	}

	.caneta-preta,
	.caneta-vermelha,
	.iceberg path {
		fill: none;
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.caneta-preta,
	.iceberg path {
		stroke: #0a0a0a;
	}
	.caneta-vermelha {
		stroke: #d4231a;
		stroke-width: 3.5;
	}
	.grosso {
		stroke-width: 11;
	}
	.iceberg path {
		fill: #fff;
		stroke-width: 6;
	}
	.iceberg .agua {
		fill: none;
	}
	.iceberg .submerso {
		fill: none;
		stroke-width: 4;
		stroke-dasharray: 10 10;
	}
	.sublinhado {
		fill: none;
		stroke: #d4231a;
		stroke-width: 5;
		stroke-linecap: round;
	}

	/* No celular o desenho fica pequeno: traço e letra mais grossos para continuar legível. */
	@media (max-width: 767px) {
		.caneta-preta {
			stroke-width: 6;
		}
		.caneta-vermelha {
			stroke-width: 6;
		}
		.grosso {
			stroke-width: 16;
		}
		.anotacao-whats {
			font-size: 38px;
		}
	}

	/* O traço se desenha UMA vez, só em telas grandes (o path tem pathLength=1). */
	@media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
		.traco {
			stroke-dasharray: 1;
			stroke-dashoffset: 1;
			animation: desenhar 0.9s ease-out var(--atraso, 0s) forwards;
		}
	}
	@keyframes desenhar {
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
