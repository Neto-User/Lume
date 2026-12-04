import { onMount } from 'svelte';
import { refreshAll } from '$app/navigation';

/**
 * Escuta o canal do painel e recarrega os dados da página quando chega
 * pedido novo ou mensagem de cliente. Chame no <script> de uma página do painel.
 */
export function atualizarAoVivo() {
	onMount(() => {
		const es = new EventSource('/api/admin/eventos');
		let agendado: ReturnType<typeof setTimeout> | undefined;
		es.onmessage = () => {
			// Junta vários eventos seguidos em uma única recarga.
			clearTimeout(agendado);
			agendado = setTimeout(() => void refreshAll(), 300);
		};
		return () => {
			clearTimeout(agendado);
			es.close();
		};
	});
}
