import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

try {
  const count = await prisma.user.count();
  console.log(`users:${count}`);
  const columns = await prisma.$queryRaw`
    SELECT column_name, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'users'
    ORDER BY column_name
  `;
  console.log(JSON.stringify(columns, null, 2));
} finally {
  await prisma.$disconnect();
}
