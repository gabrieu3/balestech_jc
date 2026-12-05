/* Jeito de Cozinha: interações do site (sem dependências). */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js"); // boot.js já faz isso no <head>; mantido como garantia

  var WHATSAPP_NUMBER = "5549999824496";
  var TIME_ZONE = "America/Sao_Paulo";
  // Horário da loja, em minutos desde 00:00. 0 = domingo.
  var HOURS = {
    0: null,
    1: [450, 1140],
    2: [450, 1140],
    3: [450, 1140],
    4: [450, 1140],
    5: [450, 1140],
    6: [450, 720],
  };
  var DAY_NAMES = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];

  function $(sel, ctx) {
    return (ctx || doc).querySelector(sel);
  }
  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel));
  }
  function onReady(fn) {
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", fn);
    else fn();
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Aberto agora ---------- */
  function nowInStoreZone() {
    try {
      var parts = new Intl.DateTimeFormat("en-US", {
        timeZone: TIME_ZONE,
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());
      var map = {};
      parts.forEach(function (p) {
        map[p.type] = p.value;
      });
      var day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(map.weekday);
      var minutes = parseInt(map.hour, 10) * 60 + parseInt(map.minute, 10);
      if (day < 0 || isNaN(minutes)) return null;
      return { day: day, minutes: minutes };
    } catch (e) {
      return null;
    }
  }
  function fmt(mins) {
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return (h < 10 ? "0" + h : "" + h) + "h" + (m ? (m < 10 ? "0" + m : "" + m) : "");
  }
  function nextOpening(day, minutes) {
    for (var i = 0; i < 8; i++) {
      var d = (day + i) % 7;
      var span = HOURS[d];
      if (!span) continue;
      if (i === 0 && minutes >= span[0]) continue;
      var when = i === 0 ? "hoje" : i === 1 ? "amanhã" : DAY_NAMES[d];
      return "Abre " + when + " às " + fmt(span[0]);
    }
    return "";
  }
  function updateStatus() {
    var box = $("[data-open-status]");
    if (!box) return;
    var now = nowInStoreZone();
    if (!now) return;
    var label = $("[data-status-label]", box);
    var detail = $("[data-status-detail]", box);
    var span = HOURS[now.day];
    var open = !!span && now.minutes >= span[0] && now.minutes < span[1];
    var text;
    var sub;
    if (open) {
      text = "Aberto agora";
      sub = "Fecha hoje às " + fmt(span[1]);
    } else {
      text = "Fechado agora";
      sub = nextOpening(now.day, now.minutes);
    }
    box.classList.toggle("is-open", open);
    label.textContent = "";
    var dot = doc.createElement("span");
    dot.className = "status-dot";
    dot.setAttribute("aria-hidden", "true");
    label.appendChild(dot);
    label.appendChild(doc.createTextNode(text));
    detail.textContent = sub;
  }

  /* ---------- Header + navegação ---------- */
  function initHeader() {
    var header = $("#header");
    var toggle = $(".nav-toggle");
    var nav = $("#site-nav");
    var toTop = $("[data-back-to-top]");

    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (header) header.classList.toggle("is-scrolled", y > 8);
      if (toTop) toTop.classList.toggle("is-visible", y > 900);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toggle && nav) {
      var label = $(".visually-hidden", toggle);
      var setOpen = function (open) {
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
        if (label) label.textContent = open ? "Fechar menu" : "Abrir menu";
      };
      toggle.addEventListener("click", function () {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
      });
      nav.addEventListener("click", function (e) {
        if (e.target.closest("a")) setOpen(false);
      });
      doc.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          setOpen(false);
          toggle.focus();
        }
      });
      doc.addEventListener("click", function (e) {
        if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) {
          setOpen(false);
        }
      });
      var wide = window.matchMedia("(min-width: 62.0625em)");
      var onWide = function (mq) {
        if (mq.matches) setOpen(false);
      };
      if (wide.addEventListener) wide.addEventListener("change", onWide);
      else if (wide.addListener) wide.addListener(onWide);
    }

    // Link ativo conforme a seção visível (seções sem link limpam o destaque).
    if ("IntersectionObserver" in window && nav) {
      var links = $$("a[href^='#']", nav);
      var byId = {};
      links.forEach(function (a) {
        byId[a.getAttribute("href").slice(1)] = a;
      });
      var setCurrent = function (id) {
        links.forEach(function (a) {
          if (byId[id] === a) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      };
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) setCurrent(entry.target.id);
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      $$("main > section[id]").forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  /* ---------- Filtro de marcas ---------- */
  function initFilters() {
    var group = $("[data-filters]");
    var catalog = $("[data-catalog]");
    var status = $("[data-catalog-status]");
    if (!group || !catalog) return;
    group.hidden = false;
    var buttons = $$("[data-filter]", group);
    var items = $$("[data-brand]", catalog);

    function apply(filter) {
      var shown = 0;
      items.forEach(function (item) {
        var match = filter === "*" || item.getAttribute("data-brand") === filter;
        item.hidden = !match;
        if (match) shown++;
      });
      if (status) status.textContent = shown + (shown === 1 ? " produto exibido" : " produtos exibidos");
    }
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var filter = btn.getAttribute("data-filter");
        buttons.forEach(function (b) {
          b.setAttribute("aria-pressed", String(b === btn));
        });
        if (doc.startViewTransition && !reduceMotion.matches) {
          doc.startViewTransition(function () {
            apply(filter);
          });
        } else {
          apply(filter);
        }
      });
    });
  }

  /* ---------- Abas de receitas (padrão WAI-ARIA) ---------- */
  function initTabs() {
    var wrap = $("[data-tabs]");
    if (!wrap) return;
    var list = $("[role='tablist']", wrap);
    var tabs = $$("[role='tab']", wrap);
    if (!list || !tabs.length) return;
    list.hidden = false;

    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = doc.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () {
        select(tab, false);
      });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next, true);
        }
      });
    });
    var initial = tabs.filter(function (t) {
      return t.getAttribute("aria-selected") === "true";
    })[0];
    select(initial || tabs[0], false);
    $$("[role='tabpanel']", wrap).forEach(function (p) {
      p.tabIndex = 0;
    });
  }

  /* ---------- Diálogos ---------- */
  function openDialog(dialog, opener) {
    if (!dialog || typeof dialog.showModal !== "function") return false;
    dialog._opener = opener || null;
    dialog.showModal();
    root.classList.add("has-dialog");
    return true;
  }
  function wireDialog(dialog, onClose) {
    if (!dialog) return;
    $$("[data-dialog-close]", dialog).forEach(function (b) {
      b.addEventListener("click", function () {
        dialog.close();
      });
    });
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      root.classList.remove("has-dialog");
      if (onClose) onClose();
      if (dialog._opener && dialog._opener.focus) dialog._opener.focus();
    });
  }

  /* Lightbox da galeria */
  function initLightbox() {
    var dialog = $("[data-lightbox-dialog]");
    var links = $$("[data-lightbox]");
    if (!dialog || !links.length || typeof dialog.showModal !== "function") return;
    var img = $("[data-lightbox-img]", dialog);
    var cap = $("[data-lightbox-caption]", dialog);
    var index = 0;

    function show(i) {
      index = (i + links.length) % links.length;
      var link = links[index];
      var thumb = $("img", link);
      img.src = link.getAttribute("href");
      img.alt = thumb ? thumb.alt : "";
      cap.textContent = (thumb ? thumb.alt : "") + "  ·  " + (index + 1) + " de " + links.length;
    }
    links.forEach(function (link, i) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        show(i);
        openDialog(dialog, link);
      });
    });
    $("[data-lightbox-prev]", dialog).addEventListener("click", function () {
      show(index - 1);
    });
    $("[data-lightbox-next]", dialog).addEventListener("click", function () {
      show(index + 1);
    });
    dialog.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
    wireDialog(dialog, function () {
      img.removeAttribute("src");
    });
  }

  /* Player de vídeo (YouTube sem cookies, carregado só ao abrir) */
  function initVideos() {
    var dialog = $("[data-video-dialog]");
    var frame = $("[data-video-frame]", dialog || doc);
    if (!dialog || !frame || typeof dialog.showModal !== "function") return;
    var ID = /^[A-Za-z0-9_-]{11}$/;

    $$("[data-video]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        var id = link.getAttribute("data-video");
        if (!ID.test(id)) return; // deixa o link seguir para o YouTube
        e.preventDefault();
        var iframe = doc.createElement("iframe");
        iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0";
        iframe.title = link.getAttribute("data-video-title") || "Vídeo";
        iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
        iframe.referrerPolicy = "strict-origin-when-cross-origin";
        frame.textContent = "";
        frame.appendChild(iframe);
        dialog.setAttribute("aria-label", iframe.title);
        openDialog(dialog, link);
      });
    });
    wireDialog(dialog, function () {
      frame.textContent = "";
    });
  }

  /* ---------- Trilho de promoções ---------- */
  function initRail() {
    var rail = $("[data-rail]");
    var controls = $("[data-rail-controls]");
    if (!rail || !controls) return;
    var prev = $("[data-rail-prev]", controls);
    var next = $("[data-rail-next]", controls);
    controls.hidden = false;

    function step() {
      var item = rail.firstElementChild;
      if (!item) return rail.clientWidth;
      var gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
      return item.getBoundingClientRect().width + gap;
    }
    function update() {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      prev.disabled = rail.scrollLeft <= 2;
      next.disabled = rail.scrollLeft >= max;
      controls.hidden = rail.scrollWidth <= rail.clientWidth + 2;
    }
    prev.addEventListener("click", function () {
      rail.scrollBy({ left: -step(), behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    next.addEventListener("click", function () {
      rail.scrollBy({ left: step(), behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Mensagem pelo WhatsApp ---------- */
  function initWhatsAppForm() {
    var form = $("[data-wa-form]");
    if (!form) return;
    form.noValidate = true; // sem JS, o navegador valida os campos "required"
    var name = form.querySelector("#name");
    var message = form.querySelector("#message");

    function check(field) {
      var ok = field.value.trim().length > 0;
      var err = doc.getElementById(field.getAttribute("aria-describedby"));
      field.setAttribute("aria-invalid", String(!ok));
      if (err) err.hidden = ok;
      return ok;
    }
    [name, message].forEach(function (field) {
      field.addEventListener("blur", function () {
        if (field.getAttribute("aria-invalid") !== null || field.value) check(field);
      });
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") check(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var okName = check(name);
      var okMsg = check(message);
      if (!okName) return name.focus();
      if (!okMsg) return message.focus();
      var text = "Olá! Meu nome é " + name.value.trim() + ".\n\n" + message.value.trim();
      var url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
      var win = window.open(url, "_blank");
      if (win) win.opener = null;
      else window.location.href = url;
    });
  }

  onReady(function () {
    updateStatus();
    setInterval(updateStatus, 60 * 1000);
    initHeader();
    initFilters();
    initTabs();
    initLightbox();
    initVideos();
    initRail();
    initWhatsAppForm();
    var year = $("[data-year]");
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();
