const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// Tes catégories et leurs produits (repris de docs/produits.md)
const categories = [
  {
    nom: "T-shirts", slug: "t-shirts",
    produits: [
      { nom: "T-shirt KDS Boutik", slug: "t-shirt-kds-boutik", prix: 7000, stock: 20, genre: "UNISEXE" },
      { nom: "T-shirt oversize uni", slug: "t-shirt-oversize-uni", prix: 6000, stock: 15, genre: "HOMMES" },
    ],
  },
  {
    nom: "Pantalons", slug: "pantalons",
    produits: [
      { nom: "Jean droit", slug: "jean-droit", prix: 15000, stock: 10, genre: "HOMMES" },
      { nom: "Pantalon cargo", slug: "pantalon-cargo", prix: 14000, stock: 8, genre: "HOMMES" },
    ],
  },
  {
    nom: "Chemises", slug: "chemises",
    produits: [
      { nom: "Chemise manches courtes", slug: "chemise-manches-courtes", prix: 12000, stock: 12, genre: "HOMMES" },
      { nom: "Chemise en lin", slug: "chemise-en-lin", prix: 13000, stock: 6, genre: "HOMMES" },
    ],
  },
  {
    nom: "Culottes", slug: "culottes",
    produits: [
      { nom: "Culotte en jean", slug: "culotte-en-jean", prix: 8000, stock: 10, genre: "HOMMES" },
    ],
  },
  {
    nom: "Robes", slug: "robes",
    produits: [
      { nom: "Robe longue", slug: "robe-longue", prix: 16000, stock: 5, genre: "FEMMES" },
      { nom: "Robe courte", slug: "robe-courte", prix: 12000, stock: 7, genre: "FEMMES" },
    ],
  },
  {
    nom: "Hauts femmes", slug: "hauts-femmes",
    produits: [
      { nom: "Crop top", slug: "crop-top", prix: 6000, stock: 14, genre: "FEMMES" },
    ],
  },
];

async function main() {
  // On vide les tables dans le bon ordre (des « enfants » vers les « parents »)
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // On crée chaque catégorie avec ses produits d'un coup
  for (const c of categories) {
    await prisma.category.create({
      data: {
        nom: c.nom,
        slug: c.slug,
        products: { create: c.produits },
      },
    });
  }
  console.log("Base remplie : 6 catégories, 10 produits");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());