# 🌐 kimdohee19 Portfolio

외부 라이브러리 없이 **순수 HTML / CSS / JavaScript**만으로 만든 반응형 포트폴리오 웹사이트입니다.
GitHub API로 저장소 목록을 불러와 Projects 섹션에 보여 줍니다.

- **배포 URL:** https://kimdohee19.github.io/portfolio/
- **저장소 URL:** https://github.com/kimdohee19/portfolio

---

## 📸 스크린샷

| 데스크톱 | 다크 모드 |
|---|---|
| ![데스크톱 화면](images/screenshots/desktop.png) | ![다크 모드 화면](images/screenshots/dark.png) |

| 모바일 | 모바일 메뉴 |
|---|---|
| ![모바일 화면](images/screenshots/mobile.png) | ![모바일 햄버거 메뉴](images/screenshots/mobile-menu.png) |

| Projects (GitHub API) | 에러 상태 | 폼 유효성 검사 |
|---|---|---|
| ![프로젝트 카드](images/screenshots/projects.png) | ![에러 상태](images/screenshots/error-state.png) | ![폼 에러 메시지](images/screenshots/form-validation.png) |

---

## 🛠 사용 기술

| 구분 | 내용 |
|---|---|
| HTML | 시맨틱 태그 (`header`, `nav`, `main`, `section`, `article`, `footer`) |
| CSS | CSS 변수, Flexbox, Grid, 미디어 쿼리 (모바일 퍼스트) |
| JavaScript | ES6+ (const/let, 화살표 함수, 템플릿 리터럴, 구조분해 할당, map/filter/forEach), fetch + async/await, Intersection Observer, localStorage |
| 외부 리소스 | Google Fonts (Noto Sans KR) — 허용 범위 |
| 배포 | GitHub Pages |

---

## 📁 폴더 구조

```
portfolio/
├── index.html          # 메인 페이지
├── css/
│   └── style.css       # 스타일시트
├── js/
│   └── main.js         # JavaScript (defer로 연결)
├── images/
│   ├── profile.svg     # 프로필 이미지
│   └── screenshots/    # README용 스크린샷
└── README.md
```

---

## ✨ 주요 기능

| 기능 | 설명 |
|---|---|
| 반응형 | 모바일 기본 → **768px(태블릿)**, **1024px(데스크톱)** 브레이크포인트 |
| 햄버거 메뉴 | 768px 미만에서 표시, `classList.toggle('active')`로 열고 닫기 |
| 부드러운 스크롤 | 메뉴 클릭 시 `scrollIntoView({ behavior: "smooth" })` |
| 네비게이션 배경 변경 | 스크롤 **60px** 이상에서 배경색 + 그림자 |
| 스크롤 탑 버튼 | 스크롤 **300px** 이상에서 표시, 클릭 시 맨 위로 |
| 스크롤 애니메이션 | Intersection Observer, 임계값 **threshold: 0.2** |
| 다크 모드 | 토글 버튼, `localStorage`에 저장되어 새로고침 후에도 유지 |
| GitHub API | `https://api.github.com/users/kimdohee19/repos` 호출, 포크 제외 |
| 폼 유효성 검사 | 필수값 + 이메일 형식 검사, 필드 아래 에러 메시지, 성공 메시지 |

### 기준값

| 항목 | 값 | 위치 |
|---|---|---|
| 스크롤 탑 버튼 표시 | 300px | `js/main.js` → `SCROLL_TOP_SHOW_Y` |
| 네비게이션 배경 변경 | 60px | `js/main.js` → `HEADER_SCROLLED_Y` |
| 스크롤 애니메이션 임계값 | 0.2 | `js/main.js` → `REVEAL_THRESHOLD` |

---

## 🔄 상태 → 렌더링 흐름

모든 기능은 **이벤트 → 상태(`state`) 변경 → render 함수 → 화면 업데이트** 흐름을 따릅니다.

| # | 이벤트 | 상태 변경 | 화면 업데이트 |
|---|---|---|---|
| 1 | 다크 모드 버튼 클릭 | `state.theme` = `"light"` ↔ `"dark"` | `renderTheme()` → `<html data-theme>` 변경 → CSS 변수 전체 교체 |
| 2 | 페이지 로드 / 재시도 클릭 | `state.projects.status` = `loading` → `success` / `error` / `empty` | `renderProjects()` → 스피너 / 카드 / 에러+재시도 버튼 / 빈 메시지 |
| 3 | 폼 입력(`input`) / 제출(`submit`) | 필드별 유효성 결과 | `renderFieldError()` → 에러 메시지 표시·숨김, 빨간 테두리 |
| 4 | 필터 버튼 클릭 | `state.filter` = 언어 이름 | `renderProjects()` → 해당 언어 카드만 표시 |
| 5 | 햄버거 버튼 클릭 | `state.menuOpen` = `true` ↔ `false` | `renderMenu()` → 메뉴 표시·숨김, X 아이콘 |

### API 상태 UI

| 상태 | 화면 |
|---|---|
| 로딩 | 스피너 + "로딩 중..." |
| 성공 | 저장소 카드 목록 (Grid: `auto-fit` + `minmax(250px, 1fr)`) |
| 에러 | "프로젝트를 불러올 수 없습니다" + 이유 + **다시 시도** 버튼 (403 레이트 리밋 포함) |
| 빈 상태 | "표시할 프로젝트가 없습니다" |

---

## 🎁 보너스 구현

- [x] 언어별 프로젝트 필터 (`array.filter()`)
- [x] Hero 타이핑 효과
- [x] 시스템 다크 모드 감지 (`prefers-color-scheme`, 저장된 설정이 없을 때 적용)
- [ ] 폼 실제 전송 (Formspree / EmailJS)

---

## ▶️ 로컬 실행 방법

1. VS Code에서 `portfolio` 폴더 열기
2. 확장 프로그램 **Live Server** 설치
3. `index.html` 우클릭 → **Open with Live Server**

> ⚠️ GitHub API는 로그인 없이 **시간당 60회** 제한이 있으므로 짧은 시간에 새로고침을 반복하지 않습니다.
