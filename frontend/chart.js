// Fonction pour créer/mettre à jour le graphique
function createChart(data) {
  const ctx = document.getElementById('beneficeChart').getContext('2d');

  // Détruire le graphique existant s'il y en a un
  if (window.chartInstance) {
    window.chartInstance.destroy();
  }

  window.chartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Coût', 'Revenu', 'Bénéfice'],
      datasets: [{
        label: 'Montant (FCFA)',
        data: [data.cout_reel, data.revenu, data.benefice],
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(54, 162, 235, 0.7)',
          'rgba(75, 192, 192, 0.7)'
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(75, 192, 192, 1)'
        ],
        borderWidth: 1,
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Analyse Financière de Votre Projet',
          font: {
            size: 16,
            weight: '600'
          },
          color: '#2f855a'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw.toLocaleString()} FCFA`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return `${value.toLocaleString()} FCFA`;
            }
          }
        }
      }
    }
  });
}
