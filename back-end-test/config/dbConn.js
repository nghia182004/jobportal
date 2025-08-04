import { PrismaClient } from '../src/generated/prisma/client/index.js'

const db = new PrismaClient();

export { db };