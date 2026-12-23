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
app.listen(4000, () => {
console.log("Serveur lancé sur le port 4000");
});