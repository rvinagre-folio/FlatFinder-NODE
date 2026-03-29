import { PrismaClient, Role } from '@prisma/client';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const CITIES = ['Lisboa', 'Porto', 'Leiria', 'Coimbra', 'Faro'];

async function main() {
  console.log('🌱 A iniciar seed de desenvolvimento (Ambiente Controlado)...');

  await prisma.message.deleteMany();
  await prisma.messageThread.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.flatImage.deleteMany();
  await prisma.flat.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  
  console.log('🧹 Base de dados limpa.');

  const passwordHash = await bcrypt.hash('aa11..', 10);

  const ricardoId = crypto.randomUUID();
  const adminId = crypto.randomUUID();

  const users = [
    {
      id: ricardoId,
      email: 'ricardo@test.com',
      passwordHash,
      firstName: 'Ricardo',
      lastName: 'Vinagre',
      role: Role.USER,
      birthDate: new Date('1990-01-01'),
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: adminId,
      email: 'admin@admin.pt',
      passwordHash,
      firstName: 'Admin',
      lastName: 'Admin',
      role: Role.ADMIN,
      birthDate: new Date('1985-05-05'),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  ];

  await prisma.user.createMany({ data: users });
  console.log('👤 Utilizadores criados.');

  const flatsBuffer: any[] = [];
  const allFlats: { id: string, ownerId: string }[] = [];

  const createFlatsForUser = (ownerId: string, count: number) => {
    for (let i = 0; i < count; i++) {
      const id = crypto.randomUUID();
      const createdAt = faker.date.past({ years: 1 });
      
      flatsBuffer.push({
        id,
        title: `${faker.word.adjective()} T${faker.number.int({ min: 1, max: 4 })} em ${faker.helpers.arrayElement(CITIES)}`,
        description: faker.lorem.paragraph(),
        city: faker.helpers.arrayElement(CITIES),
        rentPrice: parseFloat(faker.commerce.price({ min: 500, max: 2000 })),
        areaSize: faker.number.int({ min: 40, max: 150 }),
        streetName: faker.location.street(),
        streetNumber: faker.location.buildingNumber(),
        yearBuilt: faker.number.int({ min: 1980, max: 2023 }),
        hasAC: faker.datatype.boolean(),
        dateAvailable: faker.date.soon({ days: 30 }),
        ownerId,
        createdAt,
        updatedAt: createdAt,
      });

      allFlats.push({ id, ownerId });
    }
  };

  createFlatsForUser(ricardoId, 5);
  createFlatsForUser(adminId, 5);

  await prisma.flat.createMany({ data: flatsBuffer });
  console.log('🏠 Flats criados.');

  const threadBatches: any[] = [];
  const messageBuffer: any[] = [];

  for (const flat of allFlats) {
    const threadId = crypto.randomUUID();
    const inquirerId = flat.ownerId === ricardoId ? adminId : ricardoId;
    
    const numMessages = faker.number.int({ min: 4, max: 12 });
    let currentDate = faker.date.recent({ days: 10 });
    let lastContent = '';

    for (let i = 0; i < numMessages; i++) {
      currentDate = new Date(currentDate.getTime() + faker.number.int({ min: 60000, max: 3600000 }));
      const isOwnerTurn = i % 2 !== 0;
      const senderId = isOwnerTurn ? flat.ownerId : inquirerId;
      lastContent = faker.lorem.sentence();

      messageBuffer.push({
        id: crypto.randomUUID(),
        content: lastContent,
        senderId,
        threadId,
        createdAt: currentDate,
      });
    }

    threadBatches.push({
      id: threadId,
      flatId: flat.id,
      participantOneId: inquirerId,
      participantTwoId: flat.ownerId,
      lastMessageContent: lastContent,
      lastMessageAt: currentDate,
      unreadCountOne: 0,
      unreadCountTwo: faker.number.int({ min: 0, max: 2 }),
      updatedAt: currentDate
    });
  }

  await prisma.messageThread.createMany({ data: threadBatches });
  await prisma.message.createMany({ data: messageBuffer });
  console.log('💬 Threads e Mensagens criadas.');

  console.log('✅ Seed concluída com sucesso.');
}

main()
  .catch((e) => {
    console.error('❌ Erro durante a seed:', e);
    process.exit(1); // 1 = Exit code com Erro
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0); // 0 = Exit code de Sucesso (Força o terminal a voltar)
  });