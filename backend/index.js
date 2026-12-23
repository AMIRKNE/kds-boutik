const express = require("express");
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const app = express();
app.use(express.json());
app.get("/", (req, res) => {res.send("KDS Boutik API marche");
});
app.get("/products", async (req, res) => {
const produits = await prisma.product.findMany();
res.json(produits);
});
app.get("/products/:slug", async (req, res) => {
const produit = await prisma.product.findUnique({
where: { slug: req.params.slug },
});
res.json(produit);
});
app.get("/categories", async (req, res) => {
const categories = await prisma.category.findMany();
res.json(categories);
});
app.listen(4000, () => {
console.log("Serveur lancé sur le port 4000");
});