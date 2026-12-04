/**
 * Popula o banco com os modelos iniciais e cria o acesso da secretaria.
 *   ADMIN_EMAIL=... ADMIN_SENHA=... npm run db:seed
 * Pode rodar mais de uma vez: usa upsert.
 */
import 'dotenv/config';
import { hash } from '@node-rs/argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/lib/server/generated/prisma/client.ts';

const prisma = new PrismaClient({
	adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! })
});

const modelos = [
	{
		slug: 'energia-eolica',
		nome: 'Energia Eólica — Landing',
		categoria: 'Landing page',
		descricao:
			'Página única para empresas de energia: apresentação, projetos, números da operação e contato.',
		selo: 'NOVO',
		miniatura: '/previews/energia-eolica/thumb.webp',
		ordem: 1
	}
];

async function main() {
	for (const m of modelos) {
		await prisma.modelo.upsert({ where: { slug: m.slug }, update: m, create: m });
	}

	const email = process.env.ADMIN_EMAIL;
	const senha = process.env.ADMIN_SENHA;
	if (email && senha) {
		if (senha.length < 10) throw new Error('ADMIN_SENHA precisa de pelo menos 10 caracteres.');
		const senhaHash = await hash(senha);
		await prisma.admin.upsert({
			where: { email },
			update: { senhaHash },
			create: { email, nome: 'Secretaria', senhaHash }
		});
		console.log(`Admin ${email} pronto.`);
	} else {
		console.log('ADMIN_EMAIL/ADMIN_SENHA não definidos: nenhum admin criado.');
	}
	console.log(`${modelos.length} modelo(s) no catálogo.`);
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(() => prisma.$disconnect());
