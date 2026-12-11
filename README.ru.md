# <a href="https://ktkv.me"><img src="./public/logo_mobile.svg" alt="Kotikov logo" width="36" height="36" style="vertical-align:middle;margin-right:8px" /></a> Kotikov

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-eafff8?logo=next.js&logoColor=eafff8)](https://nextjs.org/) [![Bun](https://img.shields.io/badge/Bun-1.4.5-eafff8?logo=bun&logoColor=eafff8)](https://bun.sh/) [![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-eafff8?logo=typescript&logoColor=eafff8)](https://www.typescriptlang.org/) [![Vercel](https://img.shields.io/badge/Vercel-Deploy-eafff8?logo=vercel&logoColor=eafff8)](https://vercel.com/)

Личный дашборд Арсения Котикова, SOC-аналитика в hoster.by. На одном экране собраны два проекта, опыт, образование и контакты.

---

## Демонстрация

Живая версия: [ktkv.me](https://ktkv.me)

---

## Быстрый старт

### Требования

- Bun v1.4+

### Установка

```bash
git clone https://github.com/kotru21/kotikov.git
cd kotikov
bun install
```

### Запуск

- Dev: `bun run dev`
- Build: `bun run build`
- Start: `bun run start`
- Lint: `bun run lint`
- Test: `bun run test`

### Переменные окружения (опционально)

| Переменная          | Описание                                                                                                         |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_GA_ID` | ID Google Analytics 4. Если не задан, GA не подключается. На Vercel: Project → Settings → Environment Variables. |

---

## Структура дашборда

- `app/page.tsx` собирает главную страницу.
- `src/widgets/dashboard/` содержит адаптивную сетку, ссылки на проекты и кнопку копирования почты.
- `src/shared/config/content/` хранит тексты профиля, проекты и контакты.

---

## Технологии

- Next.js 16.5, React 19.3, TypeScript 7.0, CSS Modules
- Bun (`bun@1.4.5`)
- Vercel (Analytics, Speed Insights)
- Oxlint (проверки TypeScript и React)

---

## Деплой

Деплой на Vercel: `vercel.json` содержит `bunVersion: 1.4.x` — убедитесь, что Vercel использует Bun v1.4+ при сборке.  
Команда сборки: `bun run build`.

---

## Участие

- Используйте `bun run lint` перед созданием PR (см. `.oxlintrc.json`).
- PRs: fork → branch → PR.

---

## Контакты

- Сайт: [ktkv.me](https://ktkv.me)
- GitHub: [github.com/kotru21/kotikov](https://github.com/kotru21/kotikov)
- LinkedIn: [linkedin.com/in/arseni-batura](https://www.linkedin.com/in/arseni-batura/)
- Email: [inbox@ktkv.me](mailto:inbox@ktkv.me)
