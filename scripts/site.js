(function () {
  // Nav toggle
  var navToggle = document.querySelector("[data-nav-toggle]");
  var navLinks = document.querySelector("[data-nav-links]");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  // Year update
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  // Load article cards
  var articleGrid = document.querySelector("[data-article-grid]");
  if (articleGrid) {
    fetch("data/article-registry.json")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (!data.articles || !data.articles.length) return;

        data.articles.forEach(function (article) {
          var card = document.createElement("article");
          card.className = "article-card";
          card.innerHTML =
            '<div class="article-card-body">' +
              '<span class="pill">' + article.category + '</span>' +
              '<h3>' + article.title + '</h3>' +
              '<p>' + article.metaDescription + '</p>' +
              '<div class="article-card-meta">' +
                '<span>Updated ' + article.updatedAt + '</span>' +
              '</div>' +
              '<a href="articles/' + article.slug + '/" class="read-more">Read the guide →</a>' +
            '</div>';
          articleGrid.appendChild(card);
        });
      })
      .catch(function (err) { console.error("Failed to load articles:", err); });
  }

  // Display hero stats
  var statsContainer = document.querySelector("[data-stats]");
  if (statsContainer) {
    fetch("data/article-registry.json")
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var articleCount = data.articles ? data.articles.length : 0;
        var categories = {};
        if (data.articles) {
          data.articles.forEach(function (a) { categories[a.category] = true; });
        }
        var categoryCount = Object.keys(categories).length;

        statsContainer.innerHTML =
          '<div class="stat"><strong>' + articleCount + '</strong> <span>In-depth guides</span></div>' +
          '<div class="stat"><strong>' + categoryCount + '</strong> <span>Topic areas</span></div>' +
          '<div class="stat"><strong>0</strong> <span>Sponsored picks</span></div>';
      });
  }

  // FAQ Accordion
  var faqItems = document.querySelectorAll("[data-faq-item]");
  faqItems.forEach(function (item) {
    var trigger = item.querySelector("[data-faq-trigger]");
    var content = item.querySelector(".faq-content");

    if (trigger && content) {
      trigger.addEventListener("click", function () {
        var isOpen = item.classList.contains("is-open");

        // Toggle this item
        if (isOpen) {
          item.classList.remove("is-open");
          content.style.maxHeight = "0";
        } else {
          item.classList.add("is-open");
          content.style.maxHeight = content.scrollHeight + "px";
        }
      });

      // Initialize first item as open
      if (item.classList.contains("is-open")) {
        content.style.maxHeight = content.scrollHeight + "px";
      }
    }
  });

  // Cookie Banner
  var cookieBanner = document.querySelector("[data-cookie-banner]");
  var cookieAccept = document.querySelector("[data-cookie-accept]");

  if (cookieBanner && cookieAccept) {
    // Check if user already accepted
    var hasAccepted = localStorage.getItem("cookieAccepted");
    if (!hasAccepted) {
      cookieBanner.classList.remove("is-hidden");
    }

    cookieAccept.addEventListener("click", function () {
      localStorage.setItem("cookieAccepted", "true");
      cookieBanner.classList.add("is-hidden");
    });
  }
})();