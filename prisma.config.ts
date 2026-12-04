import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: {
		path: 'prisma/migrations',
		seed: 'tsx prisma/seed.ts'
	},
	datasource: {
		// No Neon, use a URL DIRETA (sem "-pooler") para as migrações.
		// Sem `env()` de propósito: o `prisma generate` (postinstall) não precisa de banco
		// e não deve quebrar o `npm install` numa máquina sem .env.
		url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? ''
	}
});
