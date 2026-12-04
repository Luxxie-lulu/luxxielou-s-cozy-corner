(function () {
  "use strict";

  // Copy email button
  var copyBtn = document.getElementById("copy-email-btn");
  var copyStatus = document.getElementById("copy-status");

  if (copyBtn && copyStatus) {
    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email") || "briarlux@proton.me";

      function showCopied() {
        copyStatus.textContent = "Copied to clipboard!";
        window.setTimeout(function () {
          copyStatus.textContent = "";
        }, 2500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied).catch(function () {
          fallbackCopy(email);
        });
      } else {
        fallbackCopy(email);
      }

      function fallbackCopy(text) {
        var temp = document.createElement("textarea");
        temp.value = text;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          showCopied();
        } catch (err) {
          copyStatus.textContent = "Email: " + text;
        }
        document.body.removeChild(temp);
      }
    });
  }

  // Retro lightbox modal for artwork and covers
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");
  var lastTrigger = null;

  function openLightbox(src, alt, caption, triggerEl) {
    if (!lightbox || !lightboxImg || !lightboxCaption) {
      return;
    }
    lastTrigger = triggerEl || null;
    lightboxImg.src = src;
    lightboxImg.alt = alt || caption || "Enlarged image";
    lightboxCaption.textContent = caption || "IMAGE PREVIEW";
    lightbox.hidden = false;
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) {
      return;
    }
    lightbox.hidden = true;
    if (lightboxImg) {
      lightboxImg.src = "";
      lightboxImg.alt = "";
    }
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  var triggers = document.querySelectorAll("[data-lightbox-src]");
  triggers.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var src = btn.getAttribute("data-lightbox-src");
      var caption = btn.getAttribute("data-lightbox-caption");
      var img = btn.querySelector("img");
      var alt = img ? img.getAttribute("alt") : caption;
      if (src) {
        openLightbox(src, alt, caption, btn);
      }
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) {
        closeLightbox();
      }
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeLightbox();
    }
  });

  // Smooth back-to-top anchor without leaving stale hash behavior
  var backToTop = document.getElementById("back-to-top");
  if (backToTop) {
    backToTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
})();
