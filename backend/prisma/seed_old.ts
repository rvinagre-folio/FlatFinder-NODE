import { PrismaClient, Role } from '@prisma/client';
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

const prisma = new PrismaClient();

// Configurações de Volume
const NUM_USERS = 12000;
const NUM_FLATS = 120000;
const NUM_THREADS = 10000;
const BATCH_SIZE = 2000; // Tamanho do lote para inserção na BD

// Dados Estáticos
const CITIES = [
  'Lisboa', 'Porto', 'Leiria', 'Coimbra', 'Faro', 
  'Setúbal', 'Santarém', 'Braga', 'Viseu', 'Bragança',
  'Aveiro', 'Évora', 'Guarda'
];

async function main() {
  console.log('🌱 A iniciar o seed da base de dados...');
  console.time('Seed Total');

  // 1. Limpar a base de dados
  // Ordem inversa às dependências para evitar erros de FK
  await prisma.message.deleteMany();
  await prisma.messageThread.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.flatImage.deleteMany();
  await prisma.flat.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  
  console.log('🧹 Base de dados limpa.');

  // 2. Preparar Password Hash
  const passwordHash = await bcrypt.hash('aa11..', 10);

  // 3. Criar Users
  console.log(`👤 A criar ${NUM_USERS} utilizadores...`);
  const usersBuffer: any[] = [];
  const allUserIds: string[] = [];

  // 3.1 Users Específicos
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

  // 3.2 Users Genéricos
  for (let i = 0; i < NUM_USERS - 2; i++) {
    const id = crypto.randomUUID();
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    
    // Email garantidamente único
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${i}.${id.substring(0,4)}@example.com`;

    usersBuffer.push({
      id,
      email: email,
      passwordHash,
      firstName: firstName,
      lastName: lastName,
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
  if (usersBuffer.length > 0) await prisma.user.createMany({ data: usersBuffer });
  console.log('✅ Users criados.');

  // 4. Criar Flats
  console.log(`🏠 A criar ${NUM_FLATS} imóveis...`);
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
      city: city,
      rentPrice: parseFloat(faker.commerce.price({ min: 300, max: 2500 })),
      areaSize: faker.number.int({ min: 30, max: 300 }),
      streetName: faker.location.street(),
      streetNumber: faker.location.buildingNumber(),