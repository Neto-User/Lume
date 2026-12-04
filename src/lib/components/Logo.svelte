<script lang="ts">
	let { href = '/' }: { href?: string } = $props();
</script>

<a {href} class="flex items-center gap-2.5">
	<span class="flex size-9 items-center justify-center bg-tinta font-display font-bold text-white">
		L
	</span>
	<span class="font-display text-xl font-bold tracking-tight">
		Lume<span class="text-acento">.</span>
	</span>
</a>
