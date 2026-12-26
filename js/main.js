/* =========================================================
   설정값 (기준값을 바꾸고 싶으면 여기만 고치면 됨)
   ========================================================= */
const GITHUB_USERNAME = "kimdohee19";
const SCROLL_TOP_SHOW_Y = 300;   // 스크롤 탑 버튼이 나타나는 높이(px)
const HEADER_SCROLLED_Y = 60;    // 네비게이션 배경이 바뀌는 높이(px)
const REVEAL_THRESHOLD = 0.2;    // 스크롤 애니메이션 임계값 (요소가 20% 보이면 등장)
const THEME_STORAGE_KEY = "theme";

/* =========================================================
   DOM 요소 선택 (querySelector / querySelectorAll)
   ========================================================= */
const header = document.querySelector("#header");
const hamburger = document.querySelector("#hamburger");
const navMenu = document.querySelector("#nav-menu");
const navLinks = document.querySelectorAll(".nav__link");
const themeToggle = document.querySelector("#theme-toggle");
const scrollTopBtn = document.querySelector("#scroll-top");
const revealItems = document.querySelectorAll(".reveal");
const typingText = document.querySelector("#typing-text");

const projectsStatus = document.querySelector("#projects-status");
const projectsGrid = document.querySelector("#projects-grid");
const filterBox = document.querySelector("#filter");

const form = document.querySelector("#contact-form");
const formSuccess = document.querySelector("#form-success");
const yearEl = document.querySelector("#year");

/* =========================================================
   상태(state): 화면이 "지금 어떤 상황인지" 저장하는 곳
   이벤트 → 상태 변경 → render 함수 → 화면 업데이트
   ========================================================= */
const state = {
  theme: "light",          // "light" | "dark"
  menuOpen: false,         // 햄버거 메뉴 열림 여부
  projects: {
    status: "idle",        // "idle" | "loading" | "success" | "error" | "empty"
    items: [],             // GitHub 저장소 목록
    errorMessage: "",
  },
  filter: "All",           // 선택된 언어 필터
};

/* =========================================================
   1) 다크 모드: 클릭 → state.theme 변경 → renderTheme()
   ========================================================= */
const renderTheme = () => {
  document.documentElement.setAttribute("data-theme", state.theme);
  themeToggle.textContent = state.theme === "dark" ? "☀️" : "🌙";
  themeToggle.setAttribute(
    "aria-label",
    state.theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"
  );
};

const setTheme = (newTheme) => {
  state.theme = newTheme;
  localStorage.setItem(THEME_STORAGE_KEY, newTheme); // 새로고침해도 유지
  renderTheme();
};

const initTheme = () => {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  // 보너스: 저장된 값이 없으면 시스템 다크 모드 설정을 따름
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  state.theme = savedTheme ?? (prefersDark ? "dark" : "light");
  renderTheme();
};

themeToggle.addEventListener("click", () => {
  setTheme(state.theme === "dark" ? "light" : "dark");
});

/* =========================================================
   2) 햄버거 메뉴: 클릭 → state.menuOpen 변경 → renderMenu()
   ========================================================= */
const renderMenu = () => {
  navMenu.classList.toggle("active", state.menuOpen);
  hamburger.classList.toggle("active", state.menuOpen);
  hamburger.setAttribute("aria-expanded", String(state.menuOpen));
  hamburger.setAttribute("aria-label", state.menuOpen ? "메뉴 닫기" : "메뉴 열기");
};

hamburger.addEventListener("click", () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

/* =========================================================
   3) 부드러운 스크롤: 메뉴 클릭 → 해당 섹션으로 이동 + 메뉴 닫기
   ========================================================= */
navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault(); // 기본 "순간 이동" 막기
    const targetId = link.getAttribute("href");
    const target = document.querySelector(targetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
      history.pushState(null, "", targetId); // 주소창에 #about 등 표시
    }
    state.menuOpen = false;
    renderMenu();
  });
});

/* =========================================================
   4) 스크롤 이벤트: 네비 배경 변경(60px) + 스크롤 탑 버튼(300px)
   ========================================================= */
const handleScroll = () => {
  const { scrollY } = window; // 구조분해 할당

  if (scrollY >= HEADER_SCROLLED_Y) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }

  scrollTopBtn.classList.toggle("show", scrollY >= SCROLL_TOP_SHOW_Y);
};

window.addEventListener("scroll", handleScroll);

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================================================
   5) 스크롤 애니메이션: Intersection Observer
   ========================================================= */
const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        target.classList.add("visible");
        observer.unobserve(target); // 한 번 나타나면 더 이상 관찰 안 함
      }
    });
  },
  { threshold: REVEAL_THRESHOLD }
);

revealItems.forEach((item) => revealObserver.observe(item));

/* =========================================================
   6) 보너스: 타이핑 효과
   ========================================================= */
const typeText = (element, text, speed = 100) => {
  element.textContent = "";
  let index = 0;

  const timer = setInterval(() => {
    element.textContent += text[index];
    index += 1;
    if (index >= text.length) {
      clearInterval(timer);
    }
  }, speed);
};

/* =========================================================
   7) GitHub API: 호출 → state.projects 변경 → renderProjects()
   ========================================================= */

// API에서 온 글자를 HTML로 넣기 전에 안전하게 바꿔 줌 (<script> 같은 것 방지)
const escapeHTML = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));

// 저장소 1개 → 카드 HTML (템플릿 리터럴 + 구조분해 할당)
const createCard = (repo) => {
  const { name, description, html_url, language, stargazers_count, updated_at } = repo;
  const updated = new Date(updated_at).toLocaleDateString("ko-KR");

  return `
    <article class="card">
      <h3 class="card__title">${escapeHTML(name)}</h3>
      <p class="card__desc">${escapeHTML(description ?? "설명이 없습니다.")}</p>
      <div class="card__meta">
        <span>💻 ${escapeHTML(language ?? "기타")}</span>
        <span>⭐ ${stargazers_count}</span>
        <span>🕒 ${updated}</span>
      </div>
      <a class="card__link" href="${escapeHTML(html_url)}" target="_blank" rel="noopener noreferrer">GitHub에서 보기 →</a>
    </article>
  `;
};

// 필터 버튼 그리기 (언어 목록은 저장소 데이터에서 뽑음)
const renderFilter = () => {
  const { status, items } = state.projects;

  if (status !== "success") {
    filterBox.innerHTML = "";
    return;
  }

  const languages = ["All", ...new Set(items.map(({ language }) => language ?? "기타"))];

  filterBox.innerHTML = languages
    .map(
      (lang) => `
        <button type="button" class="filter__btn ${lang === state.filter ? "active" : ""}" data-lang="${escapeHTML(lang)}">
          ${escapeHTML(lang)}
        </button>
      `
    )
    .join("");
};

// 상태에 따라 Projects 영역 그리기
const renderProjects = () => {
  const { status, items, errorMessage } = state.projects;

  projectsGrid.innerHTML = "";

  if (status === "loading") {
    projectsStatus.innerHTML = `
      <div class="status">
        <div class="spinner" aria-hidden="true"></div>
        <p>로딩 중...</p>
      </div>
    `;
  } else if (status === "error") {
    projectsStatus.innerHTML = `
      <div class="status status--error">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <p>${escapeHTML(errorMessage)}</p>
        <button type="button" class="btn btn--primary" id="retry-btn">다시 시도</button>
      </div>
    `;
  } else if (status === "empty") {
    projectsStatus.innerHTML = `
      <div class="status">
        <p>표시할 프로젝트가 없습니다.</p>
      </div>
    `;
  } else if (status === "success") {
    // filter: 선택한 언어의 저장소만 남기기
    const filtered =
      state.filter === "All"
        ? items
        : items.filter(({ language }) => (language ?? "기타") === state.filter);

    if (filtered.length === 0) {
      projectsStatus.innerHTML = `<div class="status"><p>표시할 프로젝트가 없습니다.</p></div>`;
    } else {
      projectsStatus.innerHTML = "";
      // map: 데이터 배열 → 카드 HTML 배열 → 하나의 문자열
      projectsGrid.innerHTML = filtered.map(createCard).join("");
    }
  }

  renderFilter();
};

const setProjectsState = (newState) => {
  state.projects = { ...state.projects, ...newState };
  renderProjects();
};

const fetchProjects = async () => {
  setProjectsState({ status: "loading", errorMessage: "" });

  try {
    const response = await fetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`
    );

    // 403(요청 횟수 초과), 404(아이디 없음) 등은 fetch가 실패로 보지 않으므로 직접 확인
    if (!response.ok) {
      const reason =
        response.status === 403
          ? "요청 횟수 제한(시간당 60회)을 넘었습니다. 잠시 후 다시 시도해 주세요."
          : `서버 응답 오류 (${response.status})`;
      throw new Error(reason);
    }

    const repos = await response.json();
    // 포크(남의 저장소를 복사한 것)는 빼고, 내 저장소만 표시
    const myRepos = repos.filter(({ fork }) => !fork);

    if (myRepos.length === 0) {
      setProjectsState({ status: "empty", items: [] });
    } else {
      setProjectsState({ status: "success", items: myRepos });
    }
  } catch (error) {
    setProjectsState({
      status: "error",
      errorMessage: error.message || "네트워크 연결을 확인해 주세요.",
    });
  }
};

// 재시도 버튼, 필터 버튼은 나중에 생기는 요소라서 부모에 이벤트를 걸어 둠 (이벤트 위임)
projectsStatus.addEventListener("click", (event) => {
  if (event.target.id === "retry-btn") {
    fetchProjects();
  }
});

filterBox.addEventListener("click", (event) => {
  const button = event.target.closest(".filter__btn");
  if (!button) return;
  state.filter = button.dataset.lang;
  renderProjects();
});

/* =========================================================
   8) 폼 유효성 검사: 입력 → 유효성 상태 변경 → 에러 메시지 표시/숨김
   ========================================================= */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 각 필드의 검사 규칙: 값을 받아서 에러 메시지(문제 없으면 빈 문자열)를 돌려줌
const validators = {
  name: (value) => (value.trim() === "" ? "이름을 입력해 주세요." : ""),
  email: (value) => {
    if (value.trim() === "") return "이메일을 입력해 주세요.";
    if (!EMAIL_PATTERN.test(value.trim())) return "올바른 이메일 형식이 아닙니다. (예: name@email.com)";
    return "";
  },
  message: (value) => (value.trim() === "" ? "메시지를 입력해 주세요." : ""),
};

// 필드 1개의 에러 상태를 화면에 반영
const renderFieldError = (field, message) => {
  const errorEl = document.querySelector(`#${field.id}-error`);
  errorEl.textContent = message;
  if (message) {
    field.classList.add("invalid");
    field.setAttribute("aria-invalid", "true");
  } else {
    field.classList.remove("invalid");
    field.removeAttribute("aria-invalid");
  }
};

const validateField = (field) => {
  const message = validators[field.name](field.value);
  renderFieldError(field, message);
  return message === "";
};

const formFields = form.querySelectorAll(".form__input");

// input 이벤트: 글자를 칠 때마다 바로 검사
formFields.forEach((field) => {
  field.addEventListener("input", () => {
    validateField(field);
    formSuccess.textContent = "";
  });
});

// submit 이벤트: 보내기 버튼
form.addEventListener("submit", (event) => {
  event.preventDefault(); // 새로고침(기본 동작) 막기

  const results = [...formFields].map(validateField);
  const isValid = results.every(Boolean);

  if (!isValid) {
    formSuccess.textContent = "";
    form.querySelector(".invalid")?.focus();
    return;
  }

  const { value: name } = form.querySelector("#name");
  formSuccess.textContent = `${name.trim()}님, 메시지가 전송되었습니다! 감사합니다 😊`;
  form.reset();
});

/* =========================================================
   시작
   ========================================================= */
initTheme();
handleScroll();
yearEl.textContent = new Date().getFullYear();
typeText(typingText, `I am ${GITHUB_USERNAME}.`);
fetchProjects();
