document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initReveal();
  initCounters();
  initForms();
  initYear();
  initChatbot();
  initSeoSearch();
});

function initNav() {
  const page = document.body.dataset.page;
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector(".nav-menu");
  const links = document.querySelectorAll("[data-nav]");

  links.forEach((link) => {
    if (link.dataset.nav === page) link.classList.add("active");
    link.addEventListener("click", () => {
      menu?.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
    });
  });

  toggle?.addEventListener("click", () => {
    const open = menu?.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(Boolean(open)));
  });

  document.addEventListener("click", (event) => {
    if (!toggle || !menu) return;
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  items.forEach((item) => observer.observe(item));
}

function initCounters() {
  const counters = document.querySelectorAll("[data-count]");
  if (!counters.length) return;

  const animate = (node) => {
    const target = Number(node.dataset.count || 0);
    const prefix = node.dataset.prefix || "";
    const suffix = node.dataset.suffix || "";
    const startTime = performance.now();
    const duration = 1400;

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animate);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

function initForms() {
  document.querySelectorAll("[data-demo-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const response = form.querySelector(".form-response");
      const submit = form.querySelector('button[type="submit"]');
      if (submit) {
        submit.disabled = true;
        submit.textContent = "Sending...";
      }

      window.setTimeout(() => {
        form.reset();
        if (response) response.textContent = form.dataset.success || "Thanks, we'll be in touch shortly.";
        if (submit) {
          submit.disabled = false;
          submit.textContent = submit.dataset.label || "Submit";
        }
      }, 850);
    });
  });
}

function initYear() {
  document.querySelectorAll(".current-year").forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
}

function initSeoSearch() {
  const input = document.querySelector("[data-seo-input]");
  const title = document.querySelector("[data-serp-title]");
  const desc = document.querySelector("[data-serp-desc]");
  if (!input || !title || !desc) return;

  const update = () => {
    const value = input.value.trim() || "digital marketing strategy";
    title.textContent = `DigitalBoost Marketing | ${value} campaigns that convert`;
    desc.textContent = `Plan ${value} campaigns with SEO, email, social media, and analytics dashboards built to increase qualified leads and revenue.`;
  };

  input.addEventListener("input", update);
  update();
}

function initChatbot() {
  const key = "digitalBoostChatHistory";
  const history = loadChatHistory(key);
  document.body.insertAdjacentHTML("beforeend", getChatMarkup());

  const panel = document.querySelector(".chat-panel");
  const toggle = document.querySelector(".chat-toggle");
  const close = document.querySelector(".chat-close");
  const messages = document.querySelector(".chat-messages");
  const form = document.querySelector(".chat-form");
  const input = form?.querySelector("input");
  const quickReplies = document.querySelectorAll("[data-chat]");
  let queue = Promise.resolve();

  const save = () => window.localStorage.setItem(key, JSON.stringify(history));
  const scrollBottom = () => {
    messages.scrollTop = messages.scrollHeight;
  };

  const addMessage = (role, text, persist = true) => {
    const wrap = document.createElement("div");
    wrap.className = `message ${role}`;
    wrap.innerHTML = `<div class="bubble"><p style="margin:0">${text}</p></div>`;
    messages.appendChild(wrap);
    if (persist) {
      history.push({ role, text });
      save();
    }
    scrollBottom();
    return wrap.querySelector("p");
  };

  history.forEach((item) => addMessage(item.role, item.text, false));

  const typeReply = (node, text) =>
    new Promise((resolve) => {
      let index = 0;
      const step = () => {
        node.textContent = text.slice(0, index);
        index += 1;
        scrollBottom();
        if (index <= text.length) {
          window.setTimeout(step, 16);
        } else {
          resolve();
        }
      };
      step();
    });

  const botReply = (text) => {
    queue = queue.then(
      () =>
        new Promise((resolve) => {
          const replyText = getReply(text);
          const typing = document.createElement("div");
          typing.className = "message bot";
          typing.innerHTML = `<div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>`;
          messages.appendChild(typing);
          scrollBottom();

          window.setTimeout(async () => {
            typing.remove();
            const p = addMessage("bot", "", false);
            await typeReply(p, replyText);
            history.push({ role: "bot", text: replyText });
            save();
            resolve();
          }, 700);
        })
    );
  };

  const send = (text) => {
    const value = text.trim();
    if (!value) return;
    addMessage("user", value, true);
    botReply(value);
  };

  toggle?.addEventListener("click", () => {
    const hidden = panel?.hasAttribute("hidden");
    if (hidden) {
      panel.removeAttribute("hidden");
      toggle.setAttribute("aria-expanded", "true");
      window.setTimeout(() => input?.focus(), 120);
    } else {
      panel?.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  close?.addEventListener("click", () => {
    panel?.setAttribute("hidden", "");
    toggle?.setAttribute("aria-expanded", "false");
  });

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    send(input?.value || "");
    if (input) input.value = "";
  });

  quickReplies.forEach((button) => {
    button.addEventListener("click", () => send(button.dataset.chat || button.textContent || ""));
  });
}

function loadChatHistory(key) {
  const fallback = [
    {
      role: "bot",
      text: "Hi, I'm the DigitalBoost assistant. Ask about SEO, pricing, services, or contact info anytime."
    }
  ];

  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return Array.isArray(parsed) && parsed.length ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function getReply(text) {
  const message = text.toLowerCase();
  if (message.includes("service") || message.includes("offer")) {
    return "We offer SEO, email automation, social media management, paid campaign strategy, content planning, and performance reporting.";
  }
  if (message.includes("seo")) {
    return "We handle on-page SEO, technical fixes, keyword clusters, content optimization, internal linking, and backlink strategy.";
  }
  if (message.includes("pricing") || message.includes("cost")) {
    return "Our focused growth retainers usually start at $1,200 per month and scale based on channels, content scope, and ad spend.";
  }
  if (message.includes("contact") || message.includes("email") || message.includes("phone")) {
    return "You can reach us at hello@digitalboostmarketing.com or +1 (555) 240-2026. The contact page has a fast project brief form too.";
  }
  return "I can help with services, SEO details, pricing, or contact info. Try one of the quick reply buttons for a fast answer.";
}

function getChatMarkup() {
  return `
    <div class="chatbot">
      <div class="chat-panel" hidden>
        <div class="chat-head">
          <div>
            <strong>AI Growth Assistant</strong>
            <p class="small">Quick answers from DigitalBoost</p>
          </div>
          <button type="button" class="chat-close" aria-label="Close chat"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="chat-messages"></div>
        <div class="chat-suggestions">
          <button type="button" data-chat="What services do you offer?">What services do you offer?</button>
          <button type="button" data-chat="SEO details">SEO details</button>
          <button type="button" data-chat="Pricing">Pricing</button>
          <button type="button" data-chat="Contact info">Contact info</button>
        </div>
        <form class="chat-form">
          <input type="text" placeholder="Ask about campaigns, SEO, or pricing..." aria-label="Chat message" />
          <button type="submit">Send</button>
        </form>
      </div>
      <button type="button" class="chat-toggle" aria-expanded="false">
        <i class="fa-solid fa-comments"></i>
        Ask AI
      </button>
    </div>
  `;
}
