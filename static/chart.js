document.addEventListener("DOMContentLoaded", function () {
  const feedbackCounts = {
    positive: parseInt(document.getElementById("positiveCount").value),
    negative: parseInt(document.getElementById("negativeCount").value),
    neutral: parseInt(document.getElementById("neutralCount").value)
  };

  const ctx = document.getElementById("feedbackChart").getContext("2d");

  new Chart(ctx, {
    type: "pie", 
    data: {
      labels: ["Positive", "Negative", "Neutral"],
      datasets: [{
        label: "Feedback Sentiment",
        data: [
          feedbackCounts.positive,
          feedbackCounts.negative,
          feedbackCounts.neutral
        ],
        backgroundColor: ["#22c55e", "#ef4444", "#d1d5db"],
        borderColor: ["#16a34a", "#b91c1c", "#9ca3af"],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "white",
            font: { size: 14 }
          }
        },
        title: {
          display: true,
          text: "Feedback Sentiment Overview",
          color: "white",
          font: { size: 20 }
        }
      }
    }
  });
});
