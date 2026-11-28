
(() => {
  "use strict";

  const elements = {
    sidebar: document.getElementById("sidebar"),
    menuBtn: document.getElementById("menuBtn"),
    closeSidebar: document.getElementById("closeSidebar"),
    newChatBtn: document.getElementById("newChatBtn"),
    chatHistory: document.getElementById("chatHistory"),
    welcomeScreen: document.getElementById("welcomeScreen"),
    messages: document.getElementById("messages"),
    chatForm: document.getElementById("chatForm"),
    messageInput: document.getElementById("messageInput"),
    languageSelect: document.getElementById("languageSelect"),
    settingsBtn: document.getElementById("settingsBtn"),
    profileBtn: document.getElementById("profileBtn"),
    devicesBtn: document.getElementById("devicesBtn"),
    voiceBtn: document.getElementById("voiceBtn")
  };

  const STORAGE = {
    language: "zeydal_personal_language",
    history: "zeydal_personal_history"
  };

  let currentLanguage = localStorage.getItem(STORAGE.language) || "tr";
  let conversations = loadConversations();

  const translations = {
    tr: {
      newChat: "Yeni sohbet",
      history: "SOHBET GEÇMİŞİ",
      empty: "Henüz sohbet yok",
      devices: "Cihazlarım",
      settings: "Ayarlar",
      profile: "Profilim",
      welcome: "Hoş geldin.",
      subtitle: "Bugün sana nasıl yardımcı olabilirim?",
      placeholder: "ZEYDAL AI Personal'a mesaj yaz...",
      hint: "Kişisel asistanın seni dinliyor.",
      disclaimer: "ZEYDAL AI Personal özel asistanındır. Önemli bilgileri kontrol et.",
      private: "ÖZEL ASİSTAN",
      listening: "Dinleniyor...",
      micError: "Tarayıcı sesli giriş özelliğini desteklemiyor.",
      settingsTitle: "Ayarlar",
      settingsText: "Kişisel asistan ayarları yakında burada olacak.",
      profileTitle: "Profilim",
      profileText: "Kişisel profil ayarları yakında burada olacak.",
      devicesTitle: "Cihazlarım",
      devicesText: "Telefon, bilgisayar ve akıllı ev bağlantıları burada yönetilecek.",
      copied: "Kopyalandı",
      copy: "Kopyala"
    },
    en: {
      newChat: "New chat",
      history: "CHAT HISTORY",
      empty: "No conversations yet",
      devices: "My devices",
      settings: "Settings",
      profile: "My profile",
      welcome: "Welcome.",
      subtitle: "How can I help you today?",
      placeholder: "Message ZEYDAL AI Personal...",
      hint: "Your personal assistant is listening.",
      disclaimer: "ZEYDAL AI Personal is your private assistant. Check important information.",
      private: "PRIVATE ASSISTANT",
      listening: "Listening...",
      micError: "Your browser does not support voice input.",
      settingsTitle: "Settings",
      settingsText: "Personal assistant settings will be available here soon.",
      profileTitle: "My profile",
      profileText: "Personal profile settings will be available here soon.",
      devicesTitle: "My devices",
      devicesText: "Phone, computer and smart home connections will be managed here.",
      copied: "Copied",
      copy: "Copy"
    }
  };

  function t(key) {
    return translations[currentLanguage]?.[key] || translations.tr[key] || key;
  }

  function loadConversations() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE.history) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function saveConversations() {
    try {
      localStorage.setItem(STORAGE.history, JSON.stringify(conversations));
    } catch (error) {
      console.error("Conversation storage error:", error);
    }
  }

  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function getCurrentConversation() {
    return conversations.find(item => item.id === currentConversationId);
  }

  let currentConversationId = null;

  function applyLanguage() {
    document.documentElement.lang = currentLanguage;

    if (elements.languageSelect) {
      elements.languageSelect.value = currentLanguage;
    }

    if (elements.newChatBtn) {
      elements.newChatBtn.querySelector("span:last-child")?.remove();
      elements.newChatBtn.lastChild.textContent = t("newChat");
    }

    const sectionTitle = document.querySelector(".section-title");
    if (sectionTitle) sectionTitle.textContent = t("history");

    const emptyHistory = document.querySelector(".history-empty");
    if (emptyHistory) emptyHistory.textContent = t("empty");

    const devicesLabel = elements.devicesBtn?.lastChild;
    if (devicesLabel) devicesLabel.textContent = t("devices");

    const settingsLabel = elements.settingsBtn?.lastChild;
    if (settingsLabel) settingsLabel.textContent = t("settings");

    const profileLabel = elements.profileBtn?.lastChild;
    if (profileLabel) profileLabel.textContent = t("profile");

    const welcomeTitle = document.querySelector(".welcome-screen h1");
    if (welcomeTitle) welcomeTitle.textContent = t("welcome");

    const welcomeSubtitle = document.querySelector(".welcome-screen h2");
    if (welcomeSubtitle) welcomeSubtitle.textContent = t("subtitle");

    if (elements.messageInput) {
      elements.messageInput.placeholder = t("placeholder");
    }

    const hint = document.querySelector(".composer-hint");
    if (hint) {
      hint.lastChild.textContent = t("hint");
    }

    const disclaimer = document.querySelector(".disclaimer");
    if (disclaimer) disclaimer.textContent = t("disclaimer");

    const privateLabel = document.querySelector(".private-label");
    if (privateLabel) privateLabel.textContent = t("private");

    renderHistory();
  }

  function renderHistory() {
    if (!elements.chatHistory) return;

    elements.chatHistory.innerHTML = "";

    if (!conversations.length) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.textContent = t("empty");
      elements.chatHistory.appendChild(empty);
      return;
    }

    [...conversations].reverse().forEach(conversation => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "history-item";
      button.textContent = conversation.title || t("newChat");
      button.style.cssText =
        "width:100%;padding:11px 10px;text-align:left;background:transparent;border:0;border-radius:8px;color:#aab8cc;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;";

      if (conversation.id === currentConversationId) {
        button.style.background = "#17263d";
        button.style.color = "#ffffff";
      }

      button.addEventListener("click", () => openConversation(conversation.id));
      elements.chatHistory.appendChild(button);
    });
  }

  function renderMessages(conversation) {
    if (!elements.messages) return;

    elements.messages.innerHTML = "";

    conversation.messages.forEach(message => {
      addMessageToScreen(message.role, message.content, false);
    });

    updateWelcomeScreen();
    scrollToBottom();
  }

  function addMessageToScreen(role, content, save = true) {
    if (!elements.messages) return;

    if (role === "user") {
      const message = document.createElement("div");
      message.className = "message user-message";
      message.textContent = content;
      elements.messages.appendChild(message);
    } else {
      const wrapper = document.createElement("div");
      wrapper.className = "assistant-message-wrapper";

      const message = document.createElement("div");
      message.className = "message assistant-message";
      message.textContent = content;

      const actions = document.createElement("div");
      actions.className = "message-actions";

      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.className = "copy-message-btn";
      copyButton.textContent = t("copy");

      copyButton.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(content);
          copyButton.textContent = t("copied");
          setTimeout(() => {
            copyButton.textContent = t("copy");
          }, 1500);
        } catch {
          copyButton.textContent = t("copy");
        }
      });

      actions.appendChild(copyButton);
      wrapper.appendChild(message);
      wrapper.appendChild(actions);
      elements.messages.appendChild(wrapper);
    }

    if (save) {
      const conversation = getCurrentConversation();

      if (conversation) {
        conversation.messages.push({ role, content });
        saveConversations();
      }
    }

    updateWelcomeScreen();
    scrollToBottom();
  }

  function updateWelcomeScreen() {
    if (!elements.welcomeScreen || !elements.messages) return;

    const hasMessages = elements.messages.children.length > 0;
    elements.welcomeScreen.style.display = hasMessages ? "none" : "block";
  }

  function scrollToBottom() {
    if (elements.messages) {
      elements.messages.scrollTop = elements.messages.scrollHeight;
    }
  }

  function createNewChat() {
    const conversation = {
      id: createId(),
      title: t("newChat"),
      messages: [],
      createdAt: new Date().toISOString()
    };

    conversations.push(conversation);
    currentConversationId = conversation.id;

    if (elements.messages) elements.messages.innerHTML = "";

    updateWelcomeScreen();
    renderHistory();
    saveConversations();

    if (elements.messageInput) {
      elements.messageInput.value = "";
      elements.messageInput.focus();
    }

    closeSidebar();

    window.dispatchEvent(new CustomEvent("zeydal:personal:newchat"));
  }

  function openConversation(id) {
    const conversation = conversations.find(item => item.id === id);
    if (!conversation) return;

    currentConversationId = id;
    renderMessages(conversation);
    renderHistory();
    closeSidebar();
  }

  function toggleSidebar() {
    elements.sidebar?.classList.toggle("active");
  }

  function closeSidebar() {
    elements.sidebar?.classList.remove("active");
  }

  function updateConversationTitle(message) {
    const conversation = getCurrentConversation();
    if (!conversation || conversation.messages.length > 1) return;

    conversation.title = message.slice(0, 35);
    renderHistory();
    saveConversations();
  }

  function showPanel(title, description) {
    if (!elements.messages) return;

    elements.messages.innerHTML = "";

    const panel = document.createElement("div");
    panel.className = "message assistant-message";
    panel.style.cssText = "max-width:600px;margin:20px auto;width:100%;";

    const heading = document.createElement("h3");
    heading.textContent = title;
    heading.style.marginBottom = "10px";

    const paragraph = document.createElement("p");
    paragraph.textContent = description;
    paragraph.style.color = "#aab8cc";

    panel.append(heading, paragraph);
    elements.messages.appendChild(panel);

    if (elements.welcomeScreen) {
      elements.welcomeScreen.style.display = "none";
    }

    closeSidebar();
  }

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(t("micError"));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = currentLanguage === "en" ? "en-US" : "tr-TR";
    recognition.interimResults = true;

    recognition.onstart = () => {
      if (elements.voiceBtn) {
        elements.voiceBtn.classList.add("listening");
        elements.voiceBtn.title = t("listening");
      }
    };

    recognition.onresult = event => {
      let transcript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      if (elements.messageInput) {
        elements.messageInput.value = transcript;
        elements.messageInput.dispatchEvent(new Event("input"));
      }
    };

    recognition.onerror = error => {
      console.error("Speech recognition error:", error.error);
    };

    recognition.onend = () => {
      if (elements.voiceBtn) {
        elements.voiceBtn.classList.remove("listening");
        elements.voiceBtn.title = "Sesli giriş";
      }
    };

    recognition.start();
  }

  function bindEvents() {
    elements.menuBtn?.addEventListener("click", toggleSidebar);
    elements.closeSidebar?.addEventListener("click", closeSidebar);
    elements.newChatBtn?.addEventListener("click", createNewChat);

    elements.settingsBtn?.addEventListener("click", () => {
      showPanel(t("settingsTitle"), t("settingsText"));
    });

    elements.profileBtn?.addEventListener("click", () => {
      showPanel(t("profileTitle"), t("profileText"));
    });

    elements.devicesBtn?.addEventListener("click", () => {
      showPanel(t("devicesTitle"), t("devicesText"));
    });

    elements.languageSelect?.addEventListener("change", event => {
      currentLanguage = event.target.value === "en" ? "en" : "tr";
      localStorage.setItem(STORAGE.language, currentLanguage);
      applyLanguage();
    });

    elements.voiceBtn?.addEventListener("click", startVoiceInput);

    document.querySelectorAll("[data-prompt]").forEach(button => {
      button.addEventListener("click", () => {
        if (!elements.messageInput) return;

        elements.messageInput.value = button.dataset.prompt || "";
        elements.messageInput.focus();
        elements.messageInput.dispatchEvent(new Event("input"));
      });
    });

    elements.messageInput?.addEventListener("input", () => {
      elements.messageInput.style.height = "auto";
      elements.messageInput.style.height =
        Math.min(elements.messageInput.scrollHeight, 170) + "px";
    });

    elements.chatForm?.addEventListener("submit", event => {
      event.preventDefault();

      const message = elements.messageInput?.value.trim();
      if (!message) return;

      if (!currentConversationId || !getCurrentConversation()) {
        const conversation = {
          id: createId(),
          title: message.slice(0, 35),
          messages: [],
          createdAt: new Date().toISOString()
        };

        conversations.push(conversation);
        currentConversationId = conversation.id;
      }

      updateConversationTitle(message);
      addMessageToScreen("user", message);

      elements.messageInput.value = "";
      elements.messageInput.style.height = "auto";

      window.dispatchEvent(new CustomEvent("zeydal:personal:send", {
        detail: { message }
      }));

      renderHistory();
      saveConversations();
    });
  }

  function init() {
    if (elements.languageSelect) {
      elements.languageSelect.value = currentLanguage;
    }

    bindEvents();
    applyLanguage();
    renderHistory();

    const latest = conversations[conversations.length - 1];

    if (latest) {
      currentConversationId = latest.id;
      renderMessages(latest);
    } else {
      updateWelcomeScreen();
    }

    console.log("ZEYDAL AI Personal interface initialized.");
  }

  window.ZeydalPersonal = {
    createNewChat,
    openConversation,
    getConversations: () => conversations,
    addAssistantMessage: content => addMessageToScreen("assistant", content),
    getCurrentConversation,
    saveConversations
  };

  init();
})();

