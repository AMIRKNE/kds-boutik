require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const app = express();
const prisma = new PrismaClient();

app.use(cors({ origin: "http://localhost:3000" })); // autorise ton futur site
app.use(express.json());

function verifierAdmin(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Non connecté" });
  try {
    const donnees = jwt.verify(token, process.env.JWT_SECRET);
    if (donnees.role !== "ADMIN") return res.status(403).json({ message: "Accès refusé" });
    req.user = donnees;
    next();
  } catch {
    res.status(401).json({ message: "Badge invalide" });
  }
}

// Accueil de l'API
app.get("/", (req, res) => {
  res.send("KDS Boutik API marche");
});

// Liste des produits, avec filtres facultatifs :
//   /products?genre=FEMMES
//   /products?categorie=robes
app.get("/products", async (req, res) => {
  try {
    const { genre, categorie } = req.query;
    const produits = await prisma.product.findMany({
      where: {
        actif: true,                                    // on cache les produits désactivés
        ...(genre ? { genre: genre } : {}),
        ...(categorie ? { category: { slug: categorie } } : {}),
      },
      include: { category: true },                      // ajoute le nom de la catégorie
      orderBy: { id: "desc" },                          // les plus récents d'abord
    });
    res.json(produits);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur" });
  }
});

// Un seul produit, par son slug : /products/jean-droit
app.get("/products/:slug", async (req, res) => {
  try {
    const produit = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: { category: true },
    });
    if (!produit) {
      return res.status(404).json({ message: "Produit introuvable" });
    }
    res.json(produit);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur" });
  }
});

// Liste des catégories
app.get("/categories", async (req, res) => {
  try {
    const categories = await prisma.category.findMany({ orderBy: { nom: "asc" } });
    res.json(categories);
  } catch (erreur) {
    console.error(erreur);
    res.status(500).json({ message: "Erreur du serveur" });
  }
});

const PORT = process.env.PORT || 4000;
app.post("/auth/register", async (req, res) => {
  const { nom, email, motDePasse } = req.body;
  const hash = await bcrypt.hash(motDePasse, 10);
  const user = await prisma.user.create({
    data: { nom, email, motDePasseHash: hash },
  });
  res.status(201).json({ id: user.id, nom: user.nom, email: user.email });
});
app.post("/auth/login", async (req, res) => {
  const { email, motDePasse } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(motDePasse, user.motDePasseHash))) {
    return res.status(401).json({ message: "Email ou mot de passe incorrect" });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});
app.post("/admin/products", verifierAdmin, async (req, res) => {
  const produit = await prisma.product.create({ data: req.body });
  res.status(201).json(produit);
});
app.listen(PORT, () => {
  console.log(`Serveur lancé sur le port ${PORT}`);
});