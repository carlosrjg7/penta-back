import { PrismaClient, Role } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  // 🧑‍💼 Crear usuario administrador
  await prisma.user.upsert({
    where: { email: 'admin@system.com' },
    update: {},
    create: {
      email: 'admin@system.com',
      name: 'Administrador General',
      lastName: 'System',
      password: '123456',
      username: 'admin',
      dni: '12345678',
      role: Role.ADMIN,
    },
  });

  // 🏪 Crear tiendas
  const tienda1 = await prisma.tienda.create({
    data: {
      name: 'Tienda Miraflores',
      address: 'Av. Pardo 123',
      departamento: 'Lima',
      provincia: 'Lima',
      distrito: 'Miraflores',
      telefono: '999111222',
      correo: 'miraflores@tienda.com',
    },
  });

  const tienda2 = await prisma.tienda.create({
    data: {
      name: 'Tienda San Isidro',
      address: 'Av. Arequipa 456',
      departamento: 'Lima',
      provincia: 'Lima',
      distrito: 'San Isidro',
      telefono: '999333444',
      correo: 'sanisidro@tienda.com',
    },
  });

  // 👨‍💻 Crear usuarios (cajeros)
  await prisma.user.createMany({
    data: [
      {
        email: 'cajero1@tienda.com',
        name: 'Juan José',
        lastName: 'Pérez',
        password: '123456',
        role: Role.CAJERO,
        tiendaId: tienda1.id,
        dni: '87654321',
        username: 'cajero1',
      },
      {
        email: 'cajero2@tienda.com',
        name: 'Ana Alida',
        lastName: 'Garcia',
        password: '123456',
        role: Role.CAJERO,
        tiendaId: tienda2.id,
        dni: '11223344',
        username: 'cajero2',
      },
    ],
  });

  // 🧍 Crear clientes de ejemplo
  await prisma.cliente.createMany({
    data: [
      {
        username: 'player1',
        dni: '12345678',
        name: 'Carlos',
        lastName: 'Ramírez',
        fechaNacimiento: new Date('1990-05-10'),
        lugarNacimiento: 'Lima',
        email: 'carlos@email.com',
        telefono: '987654321',
      },
      {
        username: 'player2',
        dni: '87654321',
        name: 'María',
        lastName: 'Lopez',
        fechaNacimiento: new Date('1992-11-20'),
        lugarNacimiento: 'Arequipa',
        email: 'maria@email.com',
        telefono: '988776655',
      },
    ],
  });

  console.log('✅ Seed completado con éxito');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
