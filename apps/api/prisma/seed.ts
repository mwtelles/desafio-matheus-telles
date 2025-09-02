import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  await prisma.user.upsert({
    where: { login: 'aprovame' },
    update: { scopes: 'assignor:read,assignor:write,payable:read,payable:write,users:read,users:write' },
    create: { login: 'aprovame', password: 'aprovame', scopes: 'assignor:read,assignor:write,payable:read,payable:write,users:read,users:write' }
  })
  console.log('User "aprovame" created/updated with all scopes and password "aprovame"')
}
main()
  .catch((e) => {
    console.error('Error seeding database:', e)
  })
  .finally(() => prisma.$disconnect())
