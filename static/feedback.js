document.getElementById("form").addEventListener("submit", async function (e) {
  e.preventDefault();

  const message = this.message.value.trim();

  if (!message) return;

  // Send the feedback
  const response = await fetch("/submit", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `message=${encodeURIComponent(message)}`
  });

  if (response.ok) {
    // Hide form and show thank-you message
    document.getElementById("feedback-form").classList.add("hidden");
    document.getElementById("thankyou-message").classList.remove("hidden");
  }
});
