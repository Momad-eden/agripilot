const express = require("express");
const app = express();
const dataAgri = require("./data.json");        // Dataset agriculture
const dataElevage = require("./data_elevage.json"); // Dataset élevage

app.use(express.json());
app.use((req,res,next)=>{
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Access-Control-Allow-Headers","Content-Type");
  next();
});

app.post("/recommendation",(req,res)=>{
  const { type_projet, region, budget, superficie } = req.body;

  if(!type_projet || !region || !budget) {
    return res.json({ message: "Données manquantes." });
  }

  let dataset;
  if(type_projet === "agriculture") dataset = dataAgri;
  else if(type_projet === "elevage") dataset = dataElevage;
  else return res.json({ message: "Type de projet invalide." });

  const possibles = dataset.filter(item => item.regions.includes(region) && budget >= item.budget_min);

  if(possibles.length === 0) return res.json({ message: "Aucune option adaptée trouvée." });

  possibles.forEach(item => {
    if(type_projet === "agriculture") {
      // ✅ Calcul dynamique selon budget et superficie
      const coutParHectare = item.cout / 0.5; // coût pour 1 ha
      const superficieBudget = budget / coutParHectare; // hectares possibles avec le budget
      const superficieReelle = Math.min(superficie, superficieBudget);

      const proportion = superficieReelle / 0.5;
      const rendementReel = item.rendement * proportion;
      const coutReel = coutParHectare * superficieReelle;
      const revenu = rendementReel * item.prix_marche;

      item.superficie_reelle = Math.round(superficieReelle * 100) / 100;
      item.rendement_reel = Math.round(rendementReel * 100) / 100;
      item.cout_reel = Math.round(coutReel);
      item.revenu = Math.round(revenu);
      item.benefice = Math.round(revenu - coutReel);

    } else {
      // ✅ Élevage : calcul dynamique selon budget
      const coutParAnimal = item.cout / item.nb_animaux;
      const nb_animaux_reel = Math.floor(budget / coutParAnimal);
      const coutReel = nb_animaux_reel * coutParAnimal;
      const revenu = nb_animaux_reel * item.prix_vente;

      item.nb_animaux_reel = nb_animaux_reel;
      item.cout_reel = Math.round(coutReel);
      item.revenu = Math.round(revenu);
      item.benefice = Math.round(revenu - coutReel);
    }
  });

  // Sélection du meilleur projet selon bénéfice
  const meilleur = possibles.sort((a,b)=>b.benefice - a.benefice)[0];

  res.json(meilleur);
});

// Lancer le serveur
app.listen(3000, ()=>console.log("✅ Serveur AgriPilot lancé sur http://localhost:3000"));
