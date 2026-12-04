import { PrismaPg } from '@prisma/adapter-pg';
import { DATABASE_URL } from '$app/env/private';
import { PrismaClient } from '../generated/prisma/client.ts';

/**
 * Uma única instância do Prisma para o processo inteiro.
 * O app roda como servidor Node de longa duração (adapter-node / Railway),
 * então o pool do `pg` é reaproveitado entre requisições.
 *
 * Em dev o Vite recarrega módulos; guardar no globalThis evita abrir um pool novo a cada HMR.
 */
const global = globalThis as unknown as { __prisma?: PrismaClient };

export const db =
	global.__prisma ??
	new PrismaClient({ adapter: new PrismaPg({ connectionString: DATABASE_URL! }) });

global.__prisma = db;
