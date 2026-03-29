import { PrismaClient, Role } from '@prisma/client';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

const NUM_USERS = 12000;
const NUM_FLATS = 120000;
const NUM_THREADS = 10000;
const BATCH_SIZE = 2000;
const THREAD_BATCH_SIZE = 500;
const MESSAGE_BATCH_SIZE = 20000;

const CITIES = [
  'Lisboa', 'Porto', 'Leiria', 'Coimbra', 'Faro', 
  'Setúbal', 'Santarém', 'Braga', 'Viseu', 'Bragança',
  'Aveiro', 'Évora', 'Guarda'
];

async function main() {
  console.log('🌱 Starting database seed...');
  console.time('Seed Total');

  await prisma.message.deleteMany();
  await prisma.messageThread.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.flatImage.deleteMany();
  await prisma.flat.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  
  console.log('🧹 Database cleaned.');

  const passwordHash = await bcrypt.hash('aa11..', 10);
  
  console.log(`👤 Creating ${NUM_USERS} users...`);
  const usersBuffer: any[] = [];
  const allUserIds: string[] = [];

  const ricardoId = crypto.randomUUID();
  const adminId = crypto.randomUUID();

  usersBuffer.push({
    id: ricardoId,
    email: 'ricardo@test.com',
    passwordHash,
    firstName: 'Ricardo',
    lastName: 'Vinagre',
    role: Role.USER,
    birthDate: new Date('1990-01-01'),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  allUserIds.push(ricardoId);

  usersBuffer.push({
    id: adminId,
    email: 'admin@admin.pt',
    passwordHash,
    firstName: 'Admin',
    lastName: 'Admin',
    role: Role.ADMIN,
    birthDate: new Date('1985-05-05'),
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  allUserIds.push(adminId);

  for (let i = 0; i < NUM_USERS - 2; i++) {
    const id = crypto.randomUUID();
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}.${id.substring(0,4)}@example.com`;

    usersBuffer.push({
      id,
      email,
      passwordHash,
      firstName,
      lastName,
      role: Role.USER,
      birthDate: faker.date.birthdate(),
      createdAt: faker.date.past({ years: 2 }),
      updatedAt: new Date(),
    });
    
    allUserIds.push(id);

    if (usersBuffer.length >= BATCH_SIZE) {
      await prisma.user.createMany({ data: usersBuffer });
      usersBuffer.length = 0;
    }
  }
  
  if (usersBuffer.length > 0) {
    await prisma.user.createMany({ data: usersBuffer });
    usersBuffer.length = 0;
  }
  console.log('✅ Users created.');

  console.log(`🏠 Creating ${NUM_FLATS} flats...`);
  const flatsBuffer: any[] = [];
  const allFlatIds: { id: string, ownerId: string }[] = []; 

  for (let i = 0; i < NUM_FLATS; i++) {
    const id = crypto.randomUUID();
    const ownerId = faker.helpers.arrayElement(allUserIds); 
    const city = faker.helpers.arrayElement(CITIES);
    const createdAt = faker.date.past({ years: 1 }); 

    flatsBuffer.push({
      id,
      title: `${faker.word.adjective()} T${faker.number.int({ min: 1, max: 5 })} em ${city}`,
      description: faker.lorem.paragraph(),
      city,
      rentPrice: parseFloat(faker.commerce.price({ min: 300, max: 2500 })),
      areaSize: faker.number.int({ min: 30, max: 300 }),
      streetName: faker.location.street(),
      streetNumber: faker.location.buildingNumber(),
      yearBuilt: faker.number.int({ min: 1950, max: 2024 }),
      hasAC: faker.datatype.boolean(),
      dateAvailable: faker.date.soon({ days: 60 }),
      ownerId,
      createdAt,
      updatedAt: createdAt,
    });
    
    allFlatIds.push({ id, ownerId });

    if (flatsBuffer.length >= BATCH_SIZE) {
      await prisma.flat.createMany({ data: flatsBuffer });
      flatsBuffer.length = 0;
    }
  }
  
  if (flatsBuffer.length > 0) {
    await prisma.flat.createMany({ data: flatsBuffer });
    flatsBuffer.length = 0;
  }
  console.log('✅ Flats created.');

  console.log(`💬 Creating ${NUM_THREADS} threads and ~1.2M messages...`);
  
  const threadBatches: any[] = [];
  const messageBuffer: any[] = [];
  const createdThreadsSet = new Set<string>(); 
  
  let threadsCreated = 0;
  let totalMessages = 0;

  while (threadsCreated < NUM_THREADS) {
    const flat = faker.helpers.arrayElement(allFlatIds);
    const participantOneId = flat.ownerId; 
    
    let participantTwoId = faker.helpers.arrayElement(allUserIds);
    while (participantTwoId === participantOneId) { 
      participantTwoId = faker.helpers.arrayElement(allUserIds); 
    }

    const uniqueKey = `${flat.id}-${participantOneId}-${participantTwoId}`;
    if (createdThreadsSet.has(uniqueKey)) continue; 
    
    createdThreadsSet.add(uniqueKey);

    const threadId = crypto.randomUUID();
    const lastMsgDate = faker.date.recent({ days: 30 });

    threadBatches.push({
      id: threadId,
      flatId: flat.id,
      participantOneId,
      participantTwoId,
      lastMessageContent: faker.lorem.sentence(),
      lastMessageAt: lastMsgDate,
      unreadCountOne: faker.number.int({ min: 0, max: 5 }),
      unreadCountTwo: faker.number.int({ min: 0, max: 5 }),
      updatedAt: lastMsgDate
    });

    let numMsgsInThread = 0;
    const chance = Math.random() * 100;

    if (chance < 20) {
      numMsgsInThread = faker.number.int({ min: 5, max: 30 }); 
    } else if (chance < 60) {
      numMsgsInThread = faker.number.int({ min: 31, max: 100 }); 
    } else if (chance < 90) {
      numMsgsInThread = faker.number.int({ min: 101, max: 250 }); 
    } else {
      numMsgsInThread = faker.number.int({ min: 251, max: 500 }); 
    }

    let threadDate = faker.date.past({ years: 0.5, refDate: lastMsgDate });

    for (let m = 0; m < numMsgsInThread; m++) {
      threadDate = new Date(threadDate.getTime() + faker.number.int({ min: 60000, max: 3600000 }));
      
      messageBuffer.push({
        id: crypto.randomUUID(),
        content: faker.lorem.sentences(faker.number.int({ min: 1, max: 3 })),
        senderId: Math.random() > 0.5 ? participantOneId : participantTwoId,
        threadId,
        createdAt: threadDate,
      });
      totalMessages++;
    }

    threadsCreated++;

    if (threadBatches.length >= THREAD_BATCH_SIZE || messageBuffer.length >= MESSAGE_BATCH_SIZE) {
      if (threadBatches.length > 0) {
        await prisma.messageThread.createMany({ data: threadBatches });
        threadBatches.length = 0;
      }
      
      if (messageBuffer.length > 0) {
        await prisma.message.createMany({ data: messageBuffer });
        messageBuffer.length = 0;
        process.stdout.write(`\r   -> Threads: ${threadsCreated} | Messages: ${totalMessages}`);
      }
    }
  }

  if (threadBatches.length > 0) {
    await prisma.messageThread.createMany({ data: threadBatches });
  }

  if (messageBuffer.length > 0) {
    await prisma.message.createMany({ data: messageBuffer });
    process.stdout.write(`\r   -> Threads: ${threadsCreated} | Messages: ${totalMessages}`);
  }

  console.log(`\n✅ Success: ${threadsCreated} Threads and ${totalMessages} Messages created.`);
  console.timeEnd('Seed Total');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });