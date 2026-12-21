/* Contact page: "Subcontractor & Supplier Registration" form
   (two-step wizard + validation + EmailJS). Separate from contact.js */
(function () {
  "use strict";

  /* =========================================
     EMAILJS SETTINGS
     Use the same service/public key as the enquiry form.
     Create ONE template for each type in EmailJS (or put the same
     template ID in both if you want a single template).
  ========================================== */
  var EMAIL_SETTINGS = {
    serviceID: "service_mbnugcx",
    publicKey: "KaUGVl93wOE_QwYho",
    templateID: "template_oe7byjl" //
  };

  // Where each registration type is delivered
  var TYPE_EMAILS = {
    subcontractor: "info@faizanahmad.in",
    supplier: "info@faizanahmad.in"
  };

  var TYPE_TITLES = {
    subcontractor: "Subcontractor Registration",
    supplier: "Supplier Registration"
  };

  var form = document.getElementById("registrationForm");
  if (!form) return;

  var steps = Array.prototype.slice.call(form.querySelectorAll("[data-step]"));
  var indicators = Array.prototype.slice.call(
    form.querySelectorAll("[data-step-indicator]")
  );
  var bar = document.querySelector(".wizard-track__bar");
  var backBtn = form.querySelector("[data-wizard-back]");
  var nextBtn = form.querySelector("[data-wizard-next]");
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn.querySelector(".btn__label");
  var submitDefaultText = submitLabel.textContent;
  var typeRadios = Array.prototype.slice.call(
    form.querySelectorAll('input[name="registrationType"]')
  );
  var typeError = document.getElementById("reg-type-error");
  var workLabel = form.querySelector("[data-work-target]");
  var workInput = document.getElementById("reg-work");

  var current = 0;

  /* =========================================
     VALIDATION
  ========================================== */
  function getError(input) {
    var value = input.value.trim();
    var label = input.getAttribute("data-label") || input.name;
    var type = input.getAttribute("data-validate");
    var min = Number(input.getAttribute("minlength"));

    if (input.required && !value) {
      return input.getAttribute("data-required-message") ||
        label + " is required.";
    }
    if (!value) return "";

    if (type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      return "Please enter a valid email address.";
    }
    if (type === "phone") {
      var digits = value.replace(/\D/g, "").length;
      if (!/^\+?[\d\s()-]+$/.test(value) || digits < 7 || digits > 15) {
        return "Please enter a valid phone number.";
      }
    }
    if (type === "url" &&
        !/^(https?:\/\/)?([\w-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(value)) {
      return "Please enter a valid website address.";
    }
    if (min && value.length < min) {
      return label + " must be at least " + min + " characters.";
    }
    return "";
  }

  function showError(box, input, message) {
    if (box) {
      box.textContent = message;
      box.style.color = "#c0392b";
      box.style.fontSize = "0.85rem";
    }
    if (input) {
      input.style.borderColor = message ? "#c0392b" : "";
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }

  function validate(input) {
    var message = getError(input);
    showError(document.getElementById(input.id + "-error"), input, message);
    return !message;
  }

  function validateType() {
    var checked = typeRadios.some(function (r) { return r.checked; });
    var message = checked
      ? ""
      : typeRadios[0].getAttribute("data-required-message") ||
        "Please choose a registration type.";
    showError(typeError, null, message);
    return checked;
  }

  // Validate all fields inside one step; returns the first invalid element
  function validateStep(index) {
    var step = steps[index];
    var firstInvalid = null;

    if (index === 0 && !validateType()) {
      firstInvalid = typeRadios[0];
    }

    var inputs = Array.prototype.slice.call(
      step.querySelectorAll(
        "input:not([type=radio]), select, textarea"
      )
    );
    inputs.forEach(function (input) {
      if (!validate(input) && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) firstInvalid.focus();
    return !firstInvalid;
  }

  /* =========================================
     WIZARD
  ========================================== */
  function goTo(index) {
    current = index;

    steps.forEach(function (step, i) {
      step.hidden = i !== index;
    });

    indicators.forEach(function (item, i) {
      item.classList.toggle("is-active", i === index);
      item.classList.toggle("is-done", i < index);
      item.classList.toggle("is-complete", i < index);
      if (i === index) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });

    var progress = steps.length > 1 ? (index / (steps.length - 1)) * 100 : 100;
    form.setAttribute("data-current-step", String(index + 1));
    form.style.setProperty("--wizard-progress", progress + "%");
    if (bar) bar.style.width = (((index + 1) / steps.length) * 100) + "%";

    var isLast = index === steps.length - 1;
    backBtn.hidden = index === 0;
    nextBtn.hidden = isLast;
    submitBtn.hidden = !isLast;

    var title = steps[index].querySelector(".wizard-step__title");
    if (title) title.focus({ preventScroll: true });
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function next() {
    if (!validateStep(current)) return;
    if (current < steps.length - 1) goTo(current + 1);
  }

  nextBtn.addEventListener("click", next);
  backBtn.addEventListener("click", function () {
    if (current > 0) goTo(current - 1);
  });

  // Change the "Types of Work" label/placeholder based on the type
  function updateWorkField() {
    var selected = typeRadios.filter(function (r) { return r.checked; })[0];
    if (!selected) return;
    if (workLabel) {
      workLabel.textContent =
        selected.getAttribute("data-work-label") ||
        workLabel.getAttribute("data-default");
    }
    if (workInput) {
      workInput.placeholder =
        selected.getAttribute("data-work-placeholder") ||
        workInput.getAttribute("data-default-placeholder") || "";
      workInput.setAttribute(
        "data-label",
        selected.getAttribute("data-work-label") || "Types of Work"
      );
    }
  }

  typeRadios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      updateWorkField();
      showError(typeError, null, "");
    });
  });

  // Live validation on blur / while fixing an error
  Array.prototype.slice
    .call(form.querySelectorAll("input:not([type=radio]), select, textarea"))
    .forEach(function (input) {
      input.addEventListener("blur", function () { validate(input); });
      ["input", "change"].forEach(function (name) {
        input.addEventListener(name, function () {
          if (input.getAttribute("aria-invalid") === "true") validate(input);
        });
      });
    });

  /* =========================================
     TOAST (styles are in contcat.css)
  ========================================== */
  var toast = null;
  var toastTimer = null;
  var TOAST_TIME = 5000;

  function hideToast() {
    if (!toast) return;
    var old = toast;
    toast = null;
    clearTimeout(toastTimer);
    old.classList.remove("is-visible");
    setTimeout(function () { old.remove(); }, 450);
  }

  function startTimer() {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, TOAST_TIME);
  }

  function showToast(message, isSuccess) {
    hideToast();

    var el = document.createElement("div");
    el.className = "toast " + (isSuccess ? "toast--success" : "toast--error");
    el.setAttribute("role", isSuccess ? "status" : "alert");
    el.style.setProperty("--toast-time", TOAST_TIME + "ms");
    el.innerHTML =
      '<span class="toast__icon" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
      (isSuccess
        ? '<polyline points="20 6 9 17 4 12"/>'
        : '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>') +
      '</svg></span>' +
      '<div class="toast__body">' +
      '<p class="toast__title"></p><p class="toast__text"></p></div>' +
      '<button type="button" class="toast__close" aria-label="Close notification">&times;</button>' +
      '<span class="toast__bar" aria-hidden="true"></span>';

    el.querySelector(".toast__title").textContent =
      isSuccess ? "Thank you!" : "Something went wrong";
    el.querySelector(".toast__text").textContent = message;
    el.querySelector(".toast__close").addEventListener("click", hideToast);

    el.addEventListener("mouseenter", function () {
      clearTimeout(toastTimer);
      el.classList.add("is-paused");
    });
    el.addEventListener("mouseleave", function () {
      el.classList.remove("is-paused");
      var b = el.querySelector(".toast__bar");
      b.style.animation = "none";
      void b.offsetWidth;
      b.style.animation = "";
      startTimer();
    });

    document.body.appendChild(el);
    void el.offsetWidth;
    el.classList.add("is-visible");
    toast = el;
    startTimer();
  }

  function setLoading(isLoading) {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("is-loading", isLoading);
    submitLabel.textContent = isLoading ? "Submitting\u2026" : submitDefaultText;
  }

  /* =========================================
     SUBMIT
  ========================================== */
  function value(data, key) {
    var v = data.get(key);
    return v ? String(v).trim() : "";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Enter key on step 1 should go to step 2, not submit
    if (current < steps.length - 1) {
      next();
      return;
    }
    if (submitBtn.disabled) return;
    hideToast();

    // Validate every step; jump back to the first one with an error
    for (var i = 0; i < steps.length; i++) {
      if (!validateStep(i)) {
        if (i !== current) goTo(i);
        return;
      }
    }

    if (!window.emailjs) {
      showToast("Email service could not load. Please try again later.", false);
      return;
    }

    var data = new FormData(form);
    var type = value(data, "registrationType"); // subcontractor | supplier
    var emirateSelect = form.elements.emirate;

    var params = {
      registration_type: TYPE_TITLES[type],       // "Subcontractor Registration" / "Supplier Registration"
      registration_type_value: type,              // "subcontractor" / "supplier"
      subject: TYPE_TITLES[type] + " - " + value(data, "companyName"),
      company_name: value(data, "companyName"),
      types_of_work: value(data, "typesOfWork"),
      work_label: type === "supplier"
        ? "Types of Work / Materials Supplied"
        : "Types of Work",
      trade_license_no: value(data, "tradeLicenseNo"),
      issuing_authority: value(data, "issuingAuthority"),
      address: value(data, "address"),
      emirate: emirateSelect.options[emirateSelect.selectedIndex].text,
      telephone: value(data, "telephone") || "-",
      fax: value(data, "fax") || "-",
      email: value(data, "email"),
      website: value(data, "website") || "-",
      contact_person: value(data, "contactPerson"),
      designation: value(data, "designation") || "-",
      mobile_number: value(data, "mobileNumber"),
      to_email: TYPE_EMAILS[type]
    };

    setLoading(true);

    window.emailjs.send(
      EMAIL_SETTINGS.serviceID,
      EMAIL_SETTINGS.templateID,
      params,
      { publicKey: EMAIL_SETTINGS.publicKey }
    ).then(function () {
      form.reset();
      typeRadios.forEach(function (r) { r.checked = false; });
      if (workLabel) workLabel.textContent = workLabel.getAttribute("data-default");
      if (workInput) workInput.placeholder = workInput.getAttribute("data-default-placeholder") || "";
      goTo(0);
      showToast(
        TYPE_TITLES[type] + " has been submitted successfully. Our team will contact you soon.",
        true
      );
    }).catch(function (error) {
      showToast(
        "Unable to submit registration. " +
          (error && error.text ? error.text : "Please try again."),
        false
      );
    }).then(function () {
      setLoading(false);
    });
  });

  // Initial state
  goTo(0);
  updateWorkField();
})();