/* ==========================================================================
   LANDING PAGE MUNDIAL 2026 & PARLEY.COM.VE
   LÓGICA DEL MOTOR JAVASCRIPT (INDEX.JS)
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // ── CONSTANTES Y VARIABLES GLOBAL ──
  // Las bases de datos se importan de group_stage_matches.js y trivia_data.js
  const matchesData = typeof WORLD_STAGE_MATCHES !== "undefined" ? WORLD_STAGE_MATCHES : [];
  const triviaData = typeof WORLD_CUP_TRIVIA !== "undefined" ? WORLD_CUP_TRIVIA : [];

  // Estado del navegador de fechas
  let activeDateString = "2026-06-11"; // Inauguración por defecto

  // ── INICIALIZACIÓN DIRECTA (FASE 5: SIN WELCOME SCREEN) ──
  initializeResponsiveLinks();
  initCountdown();
  initDateNavigator();
  renderMatches(activeDateString);
  renderRandomTrivia();
  initScrollEffects();
  initSharingModule();
  initQrModal();
  
  // Procesar deep-links con pequeño retraso para permitir carga visual del DOM
  setTimeout(handleDeepLinks, 800);

  // Helper para verificar el tipo de dispositivo
  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 768;
  }

  // Inicializar hipervínculos dinámicos en base al tipo de dispositivo del cliente
  function initializeResponsiveLinks() {
    const isMobile = isMobileDevice();
    const homeUrl = isMobile ? "https://m.parley.la/" : "https://parley.la/";
    
    // 1. Logo en la cabecera
    const heroLogo = document.getElementById("hero-logo-link-id");
    if (heroLogo) heroLogo.href = homeUrl;
    
    // 2. Botón CTA en Sección Promocional "Mundial de Ganadores"
    const promoBtn = document.querySelector(".btn-promo-action");
    if (promoBtn) promoBtn.href = homeUrl;
    
    // 3. Botón CTA en sección de registro inferior
    const ctaBtn = document.getElementById("btn-cta-register-id");
    if (ctaBtn) ctaBtn.href = homeUrl;

    // 4. Enlaces dinámicos del pie de página (Footer)
    document.querySelectorAll("footer a").forEach(link => {
      const text = link.innerText.trim().toLowerCase();
      if (text === "inicio parley") {
        link.href = homeUrl;
      } else if (text === "términos y condiciones" || text === "terminos y condiciones") {
        link.href = isMobile
          ? "https://m.parley.la/noticias/parley/la-quiniela-del-millon-en-parleycomve"
          : "https://parley.la/noticias/parley/la-quiniela-del-millon-en-parleycomve";
      }
      // NOTA: "Aviso de Privacidad" y "Soporte Técnico" se mantienen intactos apuntando a parley.com.ve
    });
  }

  // ── 2. CUENTA REGRESIVA AL MUNDIAL INTELIGENTE Y EN VIVO ──
  function initCountdown() {
    const daysEl = document.getElementById("c-days");
    const hoursEl = document.getElementById("c-hours");
    const minutesEl = document.getElementById("c-minutes");
    const secondsEl = document.getElementById("c-seconds");
    const countdownTitle = document.getElementById("countdown-title");

    if (!daysEl || !hoursEl || !minutesEl || !secondsEl || !countdownTitle) return;

    function getNextMatch() {
      const now = new Date();
      let nextMatch = null;
      
      // Ordenar partidos cronológicamente
      const sortedMatches = [...matchesData].sort((a, b) => {
        return new Date(a.local_time.replace(" ", "T")) - new Date(b.local_time.replace(" ", "T"));
      });

      for (const match of sortedMatches) {
        const matchTime = new Date(match.local_time.replace(" ", "T"));
        if (matchTime > now) {
          nextMatch = match;
          break;
        }
      }
      return nextMatch;
    }

    function updateTimer() {
      const now = new Date();
      const nextMatch = getNextMatch();

      if (!nextMatch) {
        // Todos los partidos han concluido
        countdownTitle.innerHTML = "¡LA FASE DE GRUPOS HA CONCLUIDO!";
        daysEl.innerText = "00";
        hoursEl.innerText = "00";
        minutesEl.innerText = "00";
        secondsEl.innerText = "00";
        return;
      }

      const targetDate = new Date(nextMatch.local_time.replace(" ", "T")).getTime();
      const distance = targetDate - now.getTime();

      // Verificar si es el periodo pre-torneo o durante el torneo
      const firstMatchTime = new Date("2026-06-11T15:00:00").getTime();
      if (now.getTime() < firstMatchTime) {
        countdownTitle.innerHTML = `CUENTA REGRESIVA AL PITAZO INICIAL:<br><span class="highlight-gold">${nextMatch.team1} VS ${nextMatch.team2}</span>`;
      } else {
        countdownTitle.innerHTML = `PRÓXIMO ENCUENTRO EN ESPERA:<br><span class="highlight-gold">${nextMatch.team1} VS ${nextMatch.team2}</span>`;
      }

      const days = Math.floor(distance / (1000 * 60 * 60 * 24));
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      daysEl.innerText = String(days).padStart(2, "0");
      hoursEl.innerText = String(hours).padStart(2, "0");
      minutesEl.innerText = String(minutes).padStart(2, "0");
      secondsEl.innerText = String(seconds).padStart(2, "0");
    }

    updateTimer();
    setInterval(updateTimer, 1000);
  }

  // ── 3. NAVEGADOR DE FECHAS (SLIDER) ──
  function initDateNavigator() {
    const slider = document.getElementById("date-slider");
    if (!slider || matchesData.length === 0) return;

    // Obtener todas las fechas únicas de la fase de grupos y ordenarlas
    const uniqueDates = [];
    matchesData.forEach(match => {
      const datePart = match.local_time.split(" ")[0]; // "YYYY-MM-DD"
      if (!uniqueDates.includes(datePart)) {
        uniqueDates.push(datePart);
      }
    });
    uniqueDates.sort();

    // Limpiar slider
    slider.innerHTML = "";

    // Mapear nombres de días estéticos
    const months = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    uniqueDates.forEach((dateStr, index) => {
      const [year, month, day] = dateStr.split("-");
      const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      
      const dayNum = dateObj.getDate();
      const monthLabel = months[dateObj.getMonth()];

      const btn = document.createElement("button");
      btn.className = `date-btn ${dateStr === activeDateString ? "active" : ""}`;
      btn.setAttribute("data-date", dateStr);
      btn.innerHTML = `
        <span class="d-day">DÍA ${index + 1}</span>
        <span class="d-date">${dayNum} ${monthLabel}</span>
      `;

      btn.addEventListener("click", () => {
        // Cambiar activo
        document.querySelectorAll(".date-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        activeDateString = dateStr;
        renderMatches(dateStr);
      });

      slider.appendChild(btn);
    });

    // Ajustar scroll automático hacia el activo al cargar
    setTimeout(() => {
      const activeBtn = slider.querySelector(".date-btn.active");
      if (activeBtn) {
        slider.scrollLeft = activeBtn.offsetLeft - (slider.clientWidth / 2) + (activeBtn.clientWidth / 2);
      }
    }, 300);
  }

  // ── 4. RENDERIZACIÓN DE PARTIDOS DINÁMICOS ──
  function renderMatches(dateString) {
    const grid = document.getElementById("matches-grid");
    if (!grid) return;

    grid.innerHTML = "";

    // Filtrar partidos de la fecha seleccionada
    const filteredMatches = matchesData.filter(match => match.local_time.startsWith(dateString));

    if (filteredMatches.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: var(--gray-muted)">
          <i class="fa-solid fa-calendar-xmark" style="font-size: 3rem; margin-bottom: 1rem; color: var(--red)"></i>
          <p>No se encontraron partidos programados para esta fecha.</p>
        </div>
      `;
      return;
    }

    filteredMatches.forEach(match => {
      const card = document.createElement("div");
      card.className = "match-card reveal-on-scroll";

      // Obtener el código de grupo estético
      const groupCode = getGroupFromCodes(match.team1_code, match.team2_code);

      // Calcular hora en Venezuela (GMT-4)
      const formattedVzlaTime = formatTimeOnly(match.my_time);

      // Obtener códigos de bandera para FlagCDN
      const flag1 = getFlagCode(match.team1);
      const flag2 = getFlagCode(match.team2);

      // Enlace de apuestas unificado solicitado en el Bloque 4 (Diferenciado por Web/Móvil)
      const isMobile = isMobileDevice();
      const unifiedBettingUrl = isMobile
        ? "https://m.parley.la/79-alt-parley-vip#/sport/66/category/1134/championship/3146"
        : "https://parley.la/producto/79-alt-parley-vips#/overview";

      card.innerHTML = `
        <div>
          <div class="match-meta-top">
            <div class="match-group-badge-wrap">
              <span class="match-group-badge">Grupo ${groupCode}</span>
              <button class="match-share-btn" data-id="${match.event_id}" title="Compartir este partido"><i class="fa-solid fa-share-nodes"></i></button>
            </div>
            <span class="match-venue">
              <i class="fa-solid fa-location-dot"></i> ${match.venue}
            </span>
          </div>

          <div class="match-teams-vs">
            <div class="m-team">
              <span class="m-team-name">${match.team1}</span>
              <img src="https://flagcdn.com/w80/${flag1}.png" alt="${match.team1}" class="m-team-flag" onerror="this.src='https://flagcdn.com/w80/un.png'">
            </div>
            <div class="m-vs">VS</div>
            <div class="m-team">
              <span class="m-team-name">${match.team2}</span>
              <img src="https://flagcdn.com/w80/${flag2}.png" alt="${match.team2}" class="m-team-flag" onerror="this.src='https://flagcdn.com/w80/un.png'">
            </div>
          </div>
        </div>

        <div>
          <div class="match-times">
            <div class="time-box highlight">
              <div class="time-lbl">Hora Venezuela</div>
              <div class="time-val" style="font-size: 1.25rem;"><i class="fa-regular fa-clock" style="margin-right: 0.4rem;"></i>${formattedVzlaTime}</div>
            </div>
          </div>

          <a href="${unifiedBettingUrl}" target="_blank" class="btn-card-cta">
            <i class="fa-solid fa-fire"></i> Hacer Parley
          </a>
        </div>
      `;

      grid.appendChild(card);
    });

    // Re-ejecutar animaciones de scroll para los nuevos elementos creados
    setTimeout(() => {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
          }
        });
      }, { threshold: 0.05 });

      grid.querySelectorAll(".reveal-on-scroll").forEach(el => observer.observe(el));
    }, 100);
  }

  // Helper para obtener el código ISO 2-letter de FlagCDN con normalización robusta de acentos en español
  function getFlagCode(countryName) {
    if (!countryName) return "un";
    
    const normalized = countryName
      .toLowerCase()
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s.\/]/g, "");

    const mapping = {
      "alemania": "de",
      "arabia saudita": "sa",
      "argelia": "dz",
      "argentina": "ar",
      "australia": "au",
      "austria": "at",
      "bosnia/herzeg.": "ba",
      "bosnia herzegovina": "ba",
      "bosnia": "ba",
      "brasil": "br",
      "belgica": "be",
      "cabo verde": "cv",
      "canada": "ca",
      "checa": "cz",
      "republica checa": "cz",
      "colombia": "co",
      "costa de marfil": "ci",
      "croacia": "hr",
      "curazao": "cw",
      "curacao": "cw",
      "ee.uu.": "us",
      "eeuu": "us",
      "usa": "us",
      "estados unidos": "us",
      "ecuador": "ec",
      "egipto": "eg",
      "escocia": "gb-sct",
      "espana": "es",
      "francia": "fr",
      "ghana": "gh",
      "haiti": "ht",
      "ir iran": "ir",
      "iran": "ir",
      "inglaterra": "gb-eng",
      "iraq": "iq",
      "japon": "jp",
      "jordan": "jo",
      "marruecos": "ma",
      "mexico": "mx",
      "noruega": "no",
      "nueva zelanda": "nz",
      "panama": "pa",
      "paraguay": "py",
      "paises bajos": "nl",
      "portugal": "pt",
      "qatar": "qa",
      "rd congo": "cd",
      "congo": "cd",
      "rep. de corea": "kr",
      "corea del sur": "kr",
      "corea": "kr",
      "senegal": "sn",
      "sudafrica": "za",
      "suecia": "se",
      "suiza": "ch",
      "turquia": "tr",
      "tunez": "tn",
      "uruguay": "uy",
      "uzbekistan": "uz"
    };

    return mapping[normalized] || "un";
  }

  // Helper para extraer el Grupo en base a los códigos (ej. A1 y A2 -> A)
  function getGroupFromCodes(code1, code2) {
    if (code1 && code1.length > 0) return code1[0];
    if (code2 && code2.length > 0) return code2[0];
    return "N/A";
  }

  // Helper para obtener las iniciales de 3 letras o iniciales de un país
  function getInitials(countryName) {
    const mapping = {
      "mexico": "MEX", "south africa": "RSA", "rep. of korea": "KOR", "czech rep.": "CZE",
      "canada": "CAN", "bosnia/herzeg.": "BIH", "usa": "USA", "paraguay": "PAR",
      "haiti": "HAI", "scotland": "SCO", "australia": "AUS", "turkey": "TUR",
      "brazil": "BRA", "morocco": "MAR", "qatar": "QAT", "switzerland": "SUI",
      "ivory coast": "CIV", "ecuador": "ECU", "germany": "GER", "curaçao": "CUW",
      "netherlands": "NED", "japan": "JPN", "sweden": "SWE", "tunisia": "TUN",
      "saudi arabia": "KSA", "uruguay": "URU", "spain": "ESP", "cameroon": "CMR",
      "panama": "PAN", "chile": "CHI", "colombia": "COL", "cuba": "CUB",
      "argentina": "ARG", "portugal": "POR", "uzbekistan": "UZB", "dr congo": "COD"
    };
    
    const key = countryName.toLowerCase().trim();
    if (mapping[key]) {
      return mapping[key];
    }
    
    return countryName.replace(/\s+/g, "").substring(0, 3).toUpperCase();
  }

  // Helper para formatear la hora en formato 12H (AM/PM) Aprobado
  function formatTimeOnly(dateTimeStr) {
    if (!dateTimeStr) return "--:--";
    const parts = dateTimeStr.split(" ");
    let timeStr = parts.length > 1 ? parts[1] : dateTimeStr;
    const timeParts = timeStr.split(":");
    if (timeParts.length >= 2) {
      let hours = parseInt(timeParts[0]);
      const minutes = timeParts[1];
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12; // la hora '0' debe ser '12'
      return `${hours}:${minutes} ${ampm}`;
    }
    return dateTimeStr;
  }

  // ── 5. MOTOR DE TRIVIA Y DATOS MUNDIALISTAS ALEATORIOS ──
  function renderRandomTrivia() {
    const grid = document.getElementById("trivia-grid");
    if (!grid || triviaData.length === 0) return;

    grid.innerHTML = "";

    // Verificar si hay un deep-link de trivia activo para forzar su aparición
    const params = new URLSearchParams(window.location.search);
    const sharedTriviaIndex = params.has("trivia") ? parseInt(params.get("trivia")) : null;

    const shuffled = [];
    
    // Si hay una compartida por deep link, colocarla de primera
    if (sharedTriviaIndex !== null && sharedTriviaIndex >= 0 && sharedTriviaIndex < triviaData.length) {
      shuffled.push(triviaData[sharedTriviaIndex]);
    }

    // Filtrar para no repetir la trivia compartida
    const pool = triviaData.filter((_, idx) => idx !== sharedTriviaIndex);
    
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    shuffled.push(...pool);
    const selectedTrivia = shuffled.slice(0, 3);

    selectedTrivia.forEach((trivia, index) => {
      // Buscar índice original
      const originalIndex = triviaData.findIndex(t => t.title === trivia.title);
      
      const card = document.createElement("div");
      card.className = "trivia-card reveal-on-scroll";
      card.setAttribute("data-index", originalIndex);
      card.style.transitionDelay = `${index * 0.1}s`;

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div class="trivia-icon-box">
            <i class="fa-solid ${trivia.icon || 'fa-info-circle'}"></i>
          </div>
          <button class="trivia-share-btn" data-index="${originalIndex}" title="Compartir dato curioso"><i class="fa-solid fa-share-nodes"></i></button>
        </div>
        <h3 class="trivia-title">${trivia.title}</h3>
        <p class="trivia-text">${trivia.content}</p>
      `;

      grid.appendChild(card);
    });
  }

  // ── 6. ANIMACIONES Y EFECTOS DE SCROLL (REVEAL) ──
  function initScrollEffects() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("revealed");
        }
      });
    }, { threshold: 0.05 });

    document.querySelectorAll(".reveal-on-scroll").forEach(el => observer.observe(el));
  }

  // ── 7. SISTEMA DE COMPARTIDO VIRAL DE ALTO IMPACTO (DEEP-LINKING) ──
  function initSharingModule() {
    const floatingBtn = document.getElementById("floating-share-id");

    // Compartido General
    if (floatingBtn) {
      floatingBtn.addEventListener("click", () => {
        const shareData = {
          title: "Copa Mundial 2026 - PaRLey.com.ve",
          text: "🏆 ¡El Mundial 2026 ya llegó y tienes tu lugar asegurado en el \"Mundial de Ganadores\" de PaRLey.com.ve! ⚽\n\nConsulta el fixture de la fase de grupos con horarios en Venezuela, responde trivias mundialistas y participa por bonificaciones especiales, camisas oficiales de selecciones y premios diarios.\n\n¡Ingresa y juega con ventajas exclusivas aquí! 👇",
          url: `${window.location.origin}${window.location.pathname}`
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareData.url, "¡Enlace de Parley copiado al portapapeles! 🏆");
        }
      });
    }

    // Compartir Partido y Trivia por Event Delegation
    document.addEventListener("click", (e) => {
      const matchBtn = e.target.closest(".match-share-btn");
      if (matchBtn) {
        e.stopPropagation();
        const matchId = matchBtn.getAttribute("data-id");
        const match = matchesData.find(m => String(m.event_id) === String(matchId));
        const shareUrl = `${window.location.origin}${window.location.pathname}?match=${matchId}`;
        
        let shareText = `🏆 Copa Mundial 2026 en PaRLey.com.ve 🏆\n\n🔥 ¡Un partidazo de alta tensión! `;
        if (match) {
          shareText += `${match.team1} vs ${match.team2} en la sede de ${match.venue}.`;
        } else {
          shareText += `¡Vive los mejores encuentros de la fase de grupos!`;
        }
        shareText += `\n\n¿Cuál es tu pronóstico? Haz tu parley en nuestro "Mundial de Ganadores" con cuotas mejoradas y premios todos los días aquí: 👇`;

        const shareData = {
          title: "Partido en PaRLey.com.ve",
          text: shareText,
          url: shareUrl
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareUrl, "¡Enlace del partido copiado al portapapeles! Compártelo con tus amigos ⚽");
        }
      }

      const triviaBtn = e.target.closest(".trivia-share-btn");
      if (triviaBtn) {
        e.stopPropagation();
        const triviaIndex = parseInt(triviaBtn.getAttribute("data-index"));
        const triviaItem = triviaData[triviaIndex];
        const shareUrl = `${window.location.origin}${window.location.pathname}?trivia=${triviaIndex}`;

        let shareText = `🏆 PaRLey.com.ve 🏆\n\n💡 ¿SABÍAS QUE...?\n`;
        if (triviaItem) {
          shareText += `"${triviaItem.title}": ${triviaItem.content}`;
        } else {
          shareText += `¡Descubre increíbles datos y curiosidades mundialistas!`;
        }
        shareText += `\n\n¡Únete a la campaña "Mundial de Ganadores" para ganar premios todos los días, bonos especiales y camisas oficiales aquí! 👇`;

        const shareData = {
          title: "Dato Mundialista - PaRLey.com.ve",
          text: shareText,
          url: shareUrl
        };

        if (navigator.share) {
          navigator.share(shareData).catch(err => console.log(err));
        } else {
          copyToClipboard(shareUrl, "¡Dato curioso copiado al portapapeles! Enlace generado con éxito 💡");
        }
      }
    });
  }

  function copyToClipboard(text, message) {
    navigator.clipboard.writeText(text).then(() => {
      showToastNotification(message);
    }).catch(err => {
      // Fallback manual para navegadores restrictivos
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand('copy');
        showToastNotification(message);
      } catch (err) {
        console.error('Fallo al copiar enlace: ', err);
      }
      document.body.removeChild(textArea);
    });
  }

  function showToastNotification(message) {
    const toast = document.getElementById("premium-toast-id");
    const toastText = document.getElementById("toast-message-text");
    if (!toast || !toastText) return;

    toastText.innerText = message;
    toast.classList.add("visible");

    setTimeout(() => {
      toast.classList.remove("visible");
    }, 3500);
  }

  function handleDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    
    // Compartido de Partido
    if (params.has("match")) {
      const matchId = params.get("match");
      const matched = matchesData.find(m => String(m.event_id) === String(matchId));
      if (matched) {
        const dateStr = matched.local_time.split(" ")[0]; // "YYYY-MM-DD"
        
        // Activar la fecha del partido en el carrusel
        const dateBtn = document.querySelector(`.date-btn[data-date="${dateStr}"]`);
        if (dateBtn) {
          dateBtn.click();
          
          // Esperar renderizado
          setTimeout(() => {
            const cards = document.querySelectorAll(".match-card");
            for (const card of cards) {
              const shareBtn = card.querySelector(`.match-share-btn[data-id="${matchId}"]`);
              if (shareBtn) {
                card.scrollIntoView({ behavior: "smooth", block: "center" });
                card.classList.add("shared-highlight");
                showToastNotification("¡PARTIDO COMPARTIDO ENCONTRADO! ⚽️");
                break;
              }
            }
          }, 600);
        }
      }
    }

    // Compartido de Trivia
    if (params.has("trivia")) {
      const triviaIndex = params.get("trivia");
      const triviaSection = document.getElementById("trivia-section-id");
      if (triviaSection) {
        triviaSection.scrollIntoView({ behavior: "smooth", block: "center" });
        
        setTimeout(() => {
          const targetCard = triviaSection.querySelector(`.trivia-card[data-index="${triviaIndex}"]`);
          if (targetCard) {
            targetCard.classList.add("shared-highlight");
            showToastNotification("¡DATO CURIOSO COMPARTIDO ENCONTRADO! 💡");
          }
        }, 600);
      }
    }
  }

  // ── 8. GESTIÓN DEL MODAL PREMIUM PARA CÓDIGOS QR (EMERGENTE) ──
  function initQrModal() {
    const qrModal = document.getElementById("qr-modal-id");
    const qrModalImg = document.getElementById("qr-modal-image");
    const qrModalTitle = document.getElementById("qr-modal-title");
    const qrModalIcon = document.getElementById("qr-modal-icon");
    const qrModalIconContainer = document.getElementById("qr-modal-icon-container-id");
    const qrModalClose = document.getElementById("qr-modal-close-id");

    if (!qrModal || !qrModalClose || !qrModalImg || !qrModalTitle || !qrModalIcon || !qrModalIconContainer) return;

    // Registrar clics en las tarjetas sociales
    document.querySelectorAll(".social-card").forEach(card => {
      const qrBox = card.querySelector(".qr-reveal-box");
      const title = card.querySelector("h5").innerText;
      const img = card.querySelector(".qr-image").getAttribute("src");
      const iconClass = card.querySelector(".social-icon i").className;

      function openModal(e) {
        e.preventDefault();
        e.stopPropagation();

        qrModalImg.src = img;
        qrModalTitle.innerText = `CÓDIGO QR - ${title}`;
        qrModalIcon.className = iconClass;

        // Limpiar y aplicar clases temáticas al contenedor del icono y zoom de QR
        qrModalIconContainer.className = "qr-modal-icon-container";
        qrModalImg.className = "qr-modal-img-zoom";
        if (card.classList.contains("instagram-card")) {
          qrModalIconContainer.classList.add("instagram-card-active");
        } else if (card.classList.contains("telegram-card")) {
          qrModalIconContainer.classList.add("telegram-card-active");
        } else if (card.classList.contains("whatsapp-card")) {
          qrModalIconContainer.classList.add("whatsapp-card-active");
        }

        qrModal.classList.add("open");
      }

      // Al hacer clic en el botón inferior "AMPLIAR QR" o en el recuadro del QR
      if (qrBox) {
        qrBox.style.cursor = "pointer";
        qrBox.addEventListener("click", openModal);
      }
    });

    // Cerrar modal
    qrModalClose.addEventListener("click", () => {
      qrModal.classList.remove("open");
    });

    qrModal.addEventListener("click", (e) => {
      if (e.target === qrModal) {
        qrModal.classList.remove("open");
      }
    });
  }

});
