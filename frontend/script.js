// Sélection des éléments DOM
const form = document.getElementById("agriForm");
const loadingDiv = document.getElementById("loading");
const resultatContainer = document.getElementById("resultat-container");
const exportPdfBtn = document.getElementById("exportPdf");
const resetBtn = document.getElementById("resetBtn");
const budgetInput = document.getElementById("budget");
const superficieInput = document.getElementById("superficie");
const beneficeChartCanvas = document.getElementById("beneficeChart");

let chartInstance = null;
let currentData = null; // Variable pour stocker les données actuelles

// =============================================
// Fonctions utilitaires
// =============================================
/**
 * Génère un PDF à partir des données du projet.
 */
function generatePDF() {
  if (!currentData) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("AgriPilot - Recommandation de projet", 20, 20);
  doc.setFontSize(12);

  let y = 40;
  doc.text(`Type de projet: ${currentData.type_projet === 'agriculture' ? 'Agriculture' : 'Élevage'}`, 20, y);
  y += 10;
  doc.text(`Région: ${currentData.region}`, 20, y);
  y += 10;
  doc.text(`Superficie: ${currentData.superficie_reelle || currentData.superficie} ha`, 20, y);
  y += 10;

  if (currentData.culture) {
    doc.text(`Culture: ${currentData.culture}`, 20, y);
    y += 10;
  } else if (currentData.type) {
    doc.text(`Type d'élevage: ${currentData.type}`, 20, y);
    y += 10;
  }

  if (currentData.rendement_reel) {
    doc.text(`Rendement estimé: ${currentData.rendement_reel} tonnes`, 20, y);
    y += 10;
  }

  if (currentData.nb_animaux_reel) {
    doc.text(`Nombre d'animaux: ${currentData.nb_animaux_reel}`, 20, y);
    y += 10;
  }

  doc.text(`Coût réel: ${currentData.cout_reel.toLocaleString()} FCFA`, 20, y);
  y += 10;
  doc.text(`Revenu estimé: ${currentData.revenu.toLocaleString()} FCFA`, 20, y);
  y += 10;
  doc.text(`Bénéfice estimé: ${currentData.benefice.toLocaleString()} FCFA`, 20, y);

  doc.save("AgriPilot_Recommandation.pdf");
}

/**
 * Réinitialise le formulaire et les résultats.
 */
function resetForm() {
  resultatContainer.style.display = "none";
  exportPdfBtn.style.display = "none";
  resetBtn.style.display = "none";
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
  currentData = null;
}

/**
 * Crée ou met à jour le graphique des bénéfices.
 */
function createChart(data) {
  const ctx = beneficeChartCanvas.getContext("2d");
  if (chartInstance) {
    chartInstance.destroy();
  }
  chartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Coût", "Revenu", "Bénéfice"],
      datasets: [
        {
          label: "Montant (FCFA)",
          data: [data.cout_reel, data.revenu, data.benefice],
          backgroundColor: ["#4299e1", "#48bb78", "#28a745"],
          borderRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        title: {
          display: true,
          text: "Analyse Financière",
          font: { size: 16 },
          color: "#2f855a"
        },
        tooltip: {
          callbacks: {
            label: (context) =>
              `${context.dataset.label}: ${context.raw.toLocaleString()} FCFA`,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => `${value.toLocaleString()} FCFA`,
          },
        },
      },
    },
  });
}

/**
 * Affiche les résultats dans le DOM
 */
function displayResults(data) {
  currentData = data; // Stocker les données pour le PDF

  // Mettre à jour le résumé du projet
  document.getElementById('project-type').textContent =
    data.type_projet === 'agriculture' ? 'Agriculture' : 'Élevage';
  document.getElementById('project-region').textContent = data.region;
  document.getElementById('project-area').textContent =
    `${data.superficie_reelle || data.superficie} ha`;

  // Mettre à jour la culture ou l'élevage
  const cultureElement = document.getElementById('project-culture');
  if (data.culture) {
    cultureElement.textContent = data.culture;
  } else if (data.type) {
    cultureElement.textContent = data.type;
  } else {
    cultureElement.textContent = 'Non spécifié';
  }

  // Mettre à jour les valeurs financières
  document.getElementById('project-cost').textContent =
    `${data.cout_reel.toLocaleString()} FCFA`;
  document.getElementById('project-revenue').textContent =
    `${data.revenu.toLocaleString()} FCFA`;
  document.getElementById('project-profit').textContent =
    `${data.benefice.toLocaleString()} FCFA`;

  // Créer le graphique
  createChart(data);

  // Afficher le conteneur des résultats et les boutons
  resultatContainer.style.display = "block";
  exportPdfBtn.style.display = "block";
  resetBtn.style.display = "block";
}

// =============================================
// Validation en temps réel
// =============================================
budgetInput.addEventListener("input", () => {
  if (budgetInput.value < 10000) {
    budgetInput.setCustomValidity("Le budget doit être supérieur à 10 000 FCFA.");
  } else {
    budgetInput.setCustomValidity("");
  }
});

superficieInput.addEventListener("input", () => {
  if (superficieInput.value <= 0) {
    superficieInput.setCustomValidity("La superficie doit être supérieure à 0.");
  } else {
    superficieInput.setCustomValidity("");
  }
});

// =============================================
// Gestion du formulaire
// =============================================
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const type_projet = document.getElementById("type_projet").value;
  const region = document.getElementById("region").value;
  const budget = parseFloat(budgetInput.value);
  const superficie = parseFloat(superficieInput.value);

  // Validation
  if (budget <= 0 || superficie <= 0) {
    alert("Veuillez entrer un budget et une superficie valides (supérieurs à zéro).");
    return;
  }

  // Afficher le loading
  loadingDiv.style.display = "flex";
  resultatContainer.style.display = "none";

  try {
    const response = await fetch("http://localhost:3000/recommendation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type_projet, region, budget, superficie }),
    });

    if (!response.ok) {
      throw new Error(`Erreur serveur : ${response.status}`);
    }

    const data = await response.json();
    console.log("Réponse du serveur :", data); // Debug

    if (data.message) {
      alert(data.message);
      return;
    }

    // Afficher les résultats
    displayResults(data);

  } catch (err) {
    console.error("Erreur :", err);
    alert(`Une erreur est survenue : ${err.message}. Veuillez réessayer.`);
  } finally {
    // Masquer le loading
    loadingDiv.style.display = "none";
  }
});

// Initialisation des événements des boutons
exportPdfBtn.onclick = generatePDF;
resetBtn.onclick = resetForm;
