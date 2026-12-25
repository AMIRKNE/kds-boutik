require("dotenv").config();
const bcrypt = require("bcrypt");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const categories = [
  {
    nom: "T-shirts",
    slug: "t-shirts",
    produits: [
      { nom: "T-shirt KDS Boutik", slug: "t-shirt-kds-boutik", prix: 7000, stock: 20, genre: "UNISEXE" },
      { nom: "T-shirt oversize uni", slug: "t-shirt-oversize-uni", prix: 6000, stock: 15, genre: "HOMMES" },
    ],
  },
  {
    nom: "Pantalons",
    slug: "pantalons",
    produits: [
      { nom: "Jean droit", slug: "jean-droit", prix: 15000, stock: 10, genre: "HOMMES" },
      { nom: "Pantalon cargo", slug: "pantalon-cargo", prix: 14000, stock: 8, genre: "HOMMES" },
    ],
  },
  {
    nom: "Chemises",
    slug: "chemises",
    produits: [
      { nom: "Chemise manches courtes", slug: "chemise-manches-courtes", prix: 12000, stock: 12, genre: "HOMMES" },
      { nom: "Chemise en lin", slug: "chemise-en-lin", prix: 13000, stock: 6, genre: "HOMMES" },
    ],
  },
  {
    nom: "Culottes",
    slug: "culottes",
    produits: [
      { nom: "Culotte en jean", slug: "culotte-en-jean", prix: 8000, stock: 10, genre: "HOMMES" },
    ],
  },
  {
    nom: "Robes",
    slug: "robes",
    produits: [
      { nom: "Robe longue", slug: "robe-longue", prix: 16000, stock: 5, genre: "FEMMES" },
      { nom: "Robe courte", slug: "robe-courte", prix: 12000, stock: 7, genre: "FEMMES" },
    ],
  },
  {
    nom: "Hauts femmes",
    slug: "hauts-femmes",
    produits: [
      { nom: "Crop top", slug: "crop-top", prix: 6000, stock: 14, genre: "FEMMES" },
    ],
  },
];

async function main() {
  // 1. On vérifie que le .env contient bien les infos de l'admin
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_EMAIL ou ADMIN_PASSWORD manquant dans le fichier .env");
  }

  // 2. On vide les tables (dans le bon ordre, à cause des clés étrangères)
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // 3. On crée les catégories et leurs produits
  for (const c of categories) {
    await prisma.category.create({
      data: {
        nom: c.nom,
        slug: c.slug,
        products: { create: c.produits },
      },
    });
  }

  // 4. On crée (ou met à jour) le compte admin
  const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);
  await prisma.user.upsert({
    where: { email: process.env.ADMIN_EMAIL },
    update: { motDePasseHash: hash, role: "ADMIN" },
    create: {
      nom: "Admin",
      email: process.env.ADMIN_EMAIL,
      motDePasseHash: hash,
      role: "ADMIN",
    },
  });

  console.log("Base remplie : 6 catégories, 10 produits, 1 admin");
}

main()
  .catch((erreur) => {
    console.error(erreur);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());