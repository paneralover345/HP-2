/* HPjava.js */
$(function() {
  // --- Config / answers ---
  const answers = ["Gryffindor", "Dumbledore", "Hedwig"];

  // --- Helper: show results with fade ---
  function showResults(score, total) {
    const msg = (score === total) ? "Brilliant! You’re a true wizard!"
                : (score >= Math.ceil(total/2)) ? "Good job! But you can do even better."
                : "Try again, Muggle!";
    $("#score").text(`You scored ${score} out of ${total}.`);
    $("#message").text(msg);
    $("#results").removeClass("hidden").hide().fadeIn(500);
  }

  // --- Quiz submit handler + client-side validation ---
  $("#submitQuiz").on("click", function() {
    // Validate all questions answered
    const total = answers.length;
    let answered = 0, score = 0;
    for (let i = 1; i <= total; i++) {
      const val = $(`input[name="q${i}"]:checked`).val();
      if (val) answered++;
      if (val === answers[i-1]) score++;
    }
    if (answered < total) {
      // subtle animation to highlight unfilled
      $("ol li").filter(function(index) {
        const qindex = index + 1;
        return !$(`input[name="q${qindex}"]:checked`).val();
      }).css("background","#fff7e6").animate({backgroundColor:"#ffffff"}, 600);
      alert("Please answer all questions before submitting.");
      return;
    }
    showResults(score, total);
  });

  $("#resetQuiz").on("click", function() {
    $("#quizForm")[0].reset();
    $("#results").fadeOut(250, function(){ $(this).addClass("hidden"); });
  });

  // Toggle tips
  $("#toggleExtra").on("click", function() {
    $("#extraContent").slideToggle(300);
  });

  // Reveal more spells
  $("#revealSpellBtn").on("click", function() {
    $("#moreSpells").slideToggle(500);
  });

  // Back to top
  $("#backToTop").on("click", function() {
    $("html, body").animate({ scrollTop: 0 }, 500);
  });

  // --- Load spells from local JSON (asynchronous request) ---
  // spells.json is located at /data/spells.json
  fetch("/data/spells.json")
    .then(res => {
      if (!res.ok) throw new Error("Failed to load local spells.json");
      return res.json();
    })
    .then(data => {
      // data is an array of objects: {rank, spell, usage}
      const tbody = $("#spellsTable tbody");
      tbody.empty();
      data.forEach(s => {
        tbody.append(`<tr><td>${s.rank}</td><td>${s.spell}</td><td>${s.usage}</td></tr>`);
      });
      // small fade-in
      $("#spellsTable").hide().fadeIn(500);
    })
    .catch(err => {
      console.error(err);
      $("#spellsTable tbody").append("<tr><td colspan='3'>Could not load spells list.</td></tr>");
    });

  // --- Newsletter form validation and POST to server API endpoint ---
  $("#signupForm").on("submit", function(e) {
    e.preventDefault();
    const name = $("#name").val().trim();
    const email = $("#email").val().trim();
    const house = $("#houseSelect").val();

    // client-side validation
    if (!name) { alert("Please enter your name."); $("#name").focus(); return; }
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) { alert("Please enter a valid email address."); $("#email").focus(); return; }

    // optimistic UI: show message
    $("#signupMsg").removeClass("hidden").text("Signing you up...").hide().fadeIn(300);

    // POST to server API
    fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, house })
    })
    .then(r => {
      if (!r.ok) throw new Error("Network error");
      return r.json();
    })
    .then(resp => {
      $("#signupMsg").text(resp.message);
      $("#signupForm")[0].reset();
      // slide-up highlight effect
      $("#signupMsg").delay(1200).slideUp(600, function(){ $(this).addClass("hidden").show(); });
    })
    .catch(err => {
      console.error(err);
      $("#signupMsg").text("Failed to sign up — try again later.");
    });
  });

  // Optional: fetch characters from API and log (example of server DB usage)
  $("#spellsTable").on("click", "tr", function() {
    // row click effect
    $(this).addClass("highlight").delay(300).queue(function(next){ $(this).removeClass("highlight"); next(); });
  });

});
