const navLinks = document.querySelectorAll(".nav-link");
const viewMoreBtn = document.getElementById("viewMoreBtn");
const productsWrapper = document.getElementById("productsWrapper");
const sentinel = document.getElementById("productsSentinel");
const userInput = document.getElementById("searchProd");
const titles = document.querySelectorAll("#products .card-title");
const input = document.querySelector("#userPhone");
const alertBox = document.getElementById("alert-container");
const form = input.closest("form");
const now = new Date();
let contact = "";

const getNavLink = (target) =>
  document.querySelector(`.nav-link[data-target="${target}"]`);

const iti = window.intlTelInput(input, {
  initialCountry: "ph",
  separateDialCode: true,
  autoPlaceholder: "aggressive", // show example number per country
  loadUtils: () => import("https://cdn.jsdelivr.net/npm/intl-tel-input@25.10.1/build/js/utils.js"),
});

// helpers
  function showAlert(msg, type) {
    alertBox.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show mt-2" role="alert">
        ${msg}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
      </div>`;
  }
  function clearAlert(){ alertBox.innerHTML = ""; }

  // set maxlength using the example placeholder’s digit count
  function setMaxLenFromPlaceholder() {
    const digits = (input.placeholder || "");
    if (digits) input.setAttribute("maxlength",digits.length);
  }
  // wait for utils before wiring validation
  iti.promise.then(() => {
    setMaxLenFromPlaceholder();

    input.addEventListener("countrychange", () => {
      setMaxLenFromPlaceholder();
      input.value = "";
      input.classList.remove("is-valid","is-invalid");
      clearAlert();
    });

    // validate on blur
    input.addEventListener("blur", () => {
      const valid = iti.isValidNumber();
      if (valid) {
        input.classList.add("is-valid");
        input.classList.remove("is-invalid");
        showAlert(`✅ Your number: ${iti.getNumber()}`, "success");
        contact = `${iti.getNumber()}`;
      } else {
        input.classList.add("is-invalid");
        input.classList.remove("is-valid");
        const reasons = {
          0: "Invalid number.",
          1: "Invalid country code.",
          2: "Too short.",
          3: "Too long.",
          4: "Invalid number."
        };
        const code = iti.getValidationError();
        showAlert(`❌ ${reasons[code] || "Invalid number."}`, "danger");
      }
    });

    // optional: live clear alert while typing
    input.addEventListener("input", clearAlert);

    // on submit: block if invalid; store full E.164 in hidden input if valid
    // if (form) {
    //   form.addEventListener("submit", (e) => {
    //     if (!iti.isValidNumber()) {
    //       e.preventDefault();
    //       input.focus();
    //       showAlert("❌ Please enter a valid phone number.", "danger");
    //     } else {
    //       document.getElementById("phone_e164").value = iti.getNumber(); // +639123456789
    //     }
    //   });
    // }
  });

let observerActive = true;

/* -----------------------------
   Scroll helper with navbar offset
-------------------------------- */
function scrollWithOffset(element) {
  const navbar = document.querySelector(".navbar");
  const navbarHeight = navbar ? navbar.offsetHeight : 0;
  const y = element.getBoundingClientRect().top + window.scrollY - navbarHeight;
  window.scrollTo({ top: y, behavior: "smooth" });
}

/* -----------------------------
   NAVBAR click
-------------------------------- */
navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    const target = link.dataset.target;

    // reset active classes
    navLinks.forEach((l) => l.classList.remove("active"));
    link.classList.add("active");

    if (target === "products") {
      productsWrapper.classList.remove("d-none");
      viewMoreBtn.classList.add("d-none");

      observerActive = false;

      setTimeout(() => {
        scrollWithOffset(productsWrapper);

        setTimeout(() => {
          observerActive = true;
        }, 800);
      }, 50);
    } else if (target === "home" || target === "contact" || target === "about") {
      const section = document.getElementById(target);
      if (section) {
        scrollWithOffset(section);
      }
    }
  });
});

/* -----------------------------
   VIEW MORE button click
-------------------------------- */
viewMoreBtn.addEventListener("click", () => {
  productsWrapper.classList.remove("d-none");
  viewMoreBtn.classList.add("d-none");

  observerActive = false;

  setTimeout(() => {
    scrollWithOffset(productsWrapper);

    setTimeout(() => {
      observerActive = true;
    }, 800);
  }, 50);

  // update nav active
  navLinks.forEach((l) => l.classList.remove("active"));
  getNavLink("products").classList.add("active");
});

/* -----------------------------
   OBSERVER → smooth hide products
-------------------------------- */
const observer = new IntersectionObserver(
  (entries) => {
    if (!observerActive) return;

    const entry = entries[0];
    if (entry.isIntersecting && !productsWrapper.classList.contains("d-none")) {
      productsWrapper.classList.add("d-none");
      viewMoreBtn.classList.remove("d-none");

      // switch nav back to home
      navLinks.forEach((l) => l.classList.remove("active"));
      getNavLink("home").classList.add("active");
    }
  },
  {
    root: null,
    threshold: 0.6, // sentinel must be 60% visible before triggering
    rootMargin: "-100px 0px 0px 0px", // extra breathing room below navbar
  }
);
observer.observe(sentinel);

/* -----------------------------
   SEARCH highlight + scroll
-------------------------------- */
userInput.addEventListener("input", () => {
  let text = userInput.value.trim();
  let found = false;

  titles.forEach((title) => {
    let originalText = title.textContent;

    if (text) {
      let regExp = new RegExp(text, "gi");
      if (regExp.test(originalText)) {
        title.innerHTML = originalText.replace(regExp, "<mark>$&</mark>");

        // scroll to the first match
        if (!found) {
          scrollWithOffset(title);
          found = true;
        }
      } else {
        title.textContent = originalText;
      }
    } else {
      title.textContent = originalText;
    }
  });

  if (userInput.value.trim() === "") {
    titles.forEach((title) => {
      title.textContent = title.textContent; // reset
    });
  }
});

function sendEmail() {
  let parms = {
    subject: document.getElementById("subject").value,
    name: document.getElementById("userName").value,
    time: now.toLocaleString(),
    number: contact,
    email: document.getElementById("userEmail").value,
    message: document.getElementById("message").value,
  };

  emailjs.send("service_3tn9ft8", "template_gab4ebs", parms).then(
    () => {
      showAlert("✅ Email Sent!", "success");
      setTimeout(() => window.location.reload(), 2000);
    },
    () => {
      showAlert("❌ Email Not Sent", "danger");
    }
  );
}
