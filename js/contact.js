/* Contact page: "Send Us an Enquiry" form (validation + EmailJS) */
(function () {
  "use strict";

  var EMAIL_SETTINGS = {
    serviceID: "service_mbnugcx",
    templateID: "template_622x4se",
    publicKey: "KaUGVl93wOE_QwYho"
  };

  // Department email addresses
  var DEPARTMENT_EMAILS = {
    hr: "info@gmail.com",
    tender: "faizan8900ahmad@gmail.com",
    account: "ahmadfaizanweb@gmail.com",
    general: "info@faizanahmadgmail.com"
  };

  var form = document.getElementById("enquiryForm");
  if (!form) return;

  var button = form.querySelector('button[type="submit"]');
  var buttonLabel = button.querySelector(".btn__label");
  var fields = Array.prototype.slice.call(
    form.querySelectorAll("input, select, textarea")
  );

  // Return an error message for a field, or "" if it is valid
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
    if (min && value.length < min) {
      return label + " must be at least " + min + " characters.";
    }
    return "";
  }

  // Show or clear the message under a field
  function validate(input) {
    var message = getError(input);
    var errorBox = document.getElementById(input.id + "-error");

    errorBox.textContent = message;
    errorBox.style.color = "#c0392b";
    errorBox.style.fontSize = "0.85rem";
    input.style.borderColor = message ? "#c0392b" : "";
    input.setAttribute("aria-invalid", message ? "true" : "false");

    return !message;
  }

  // Toast notification (styles are in contcat.css)
  var toast = null;
  var toastTimer = null;
  var TOAST_TIME = 5000;

  function hideToast() {
    if (!toast) return;
    var old = toast;
    toast = null;
    clearTimeout(toastTimer);
    old.classList.remove("is-visible");
    setTimeout(function () {
      old.remove();
    }, 450);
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

    // Pause while the visitor is reading it
    el.addEventListener("mouseenter", function () {
      clearTimeout(toastTimer);
      el.classList.add("is-paused");
    });
    el.addEventListener("mouseleave", function () {
      el.classList.remove("is-paused");
      // Restart the progress bar together with the timer
      var bar = el.querySelector(".toast__bar");
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
      startTimer();
    });

    document.body.appendChild(el);
    void el.offsetWidth; // lets the slide-in animation run
    el.classList.add("is-visible");
    toast = el;
    startTimer();
  }

  function setLoading(isLoading) {
    button.disabled = isLoading;
    button.classList.toggle("is-loading", isLoading);
    buttonLabel.textContent = isLoading ? "Sending\u2026" : "Submit Enquiry";
  }

  // Check a field when the user leaves it, and while fixing an error
  fields.forEach(function (input) {
    input.addEventListener("blur", function () {
      validate(input);
    });
    ["input", "change"].forEach(function (eventName) {
      input.addEventListener(eventName, function () {
        if (input.getAttribute("aria-invalid") === "true") validate(input);
      });
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (button.disabled) return;
    hideToast();

    var invalid = fields.filter(function (input) {
      return !validate(input);
    });

    if (invalid.length) {
      invalid[0].focus();
      return;
    }

    if (!window.emailjs) {
      showToast("Email service could not load. Please try again later.", false);
      return;
    }

    var data = new FormData(form);
    var department = data.get("department");
    var select = form.elements.department;

    setLoading(true);

    window.emailjs.send(
      EMAIL_SETTINGS.serviceID,
      EMAIL_SETTINGS.templateID,
      {
        name: data.get("name").trim(),
        email: data.get("email").trim(),
        phone: data.get("phone").trim() || "-",
        subject: data.get("subject").trim(),
        department: select.options[select.selectedIndex].text,
        message: data.get("message").trim(),
        to_email: DEPARTMENT_EMAILS[department]
      },
      { publicKey: EMAIL_SETTINGS.publicKey }
    ).then(function () {
      form.reset();
      showToast("Your enquiry has been sent.", true);
    }).catch(function (error) {
      showToast(
        "Unable to send enquiry. " + (error && error.text ? error.text : "Please try again."),
        false
      );
    }).then(function () {
      setLoading(false);
    });
  });
})();