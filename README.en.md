# <a href="https://ktkv.me"><img src="./public/logo_mobile.svg" alt="Kotikov logo" width="36" height="36" style="vertical-align:middle;margin-right:8px" /></a> Kotikov

[![Next.js](https://img.shields.io/badge/Next.js-16.5.1-eafff8?logo=next.js&logoColor=eafff8)](https://nextjs.org/) [![Bun](https://img.shields.io/badge/Bun-1.4.5-eafff8?logo=bun&logoColor=eafff8)](https://bun.sh/) [![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-eafff8?logo=typescript&logoColor=eafff8)](https://www.typescriptlang.org/) [![Vercel](https://img.shields.io/badge/Vercel-Deploy-eafff8?logo=vercel&logoColor=eafff8)](https://vercel.com/)

A personal dashboard for Arsenij Kotikov, a SOC analyst at hoster.by. The desktop view brings together two projects, professional experience, education and contact details on one screen.

---

## Demo

![Personal dashboard](./e2e/visual/critical-states.spec.ts-snapshots/dashboard-1440-chromium-desktop-linux.png)

---

## Quick Start

### Prerequisites

- Bun v1.4+

### Install

```bash
git clone https://github.com/kotru21/kotikov.git
cd kotikov
bun install
```

### Run

- Dev: `bun run dev`
- Build: `bun run build`
- Start: `bun run start`
- Lint: `bun run lint`
- Test: `bun run test`

### Environment variables (optional)

| Variable            | Description                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 measurement ID. If unset, GA is not loaded. On Vercel: Project → Settings → Environment Variables. |

---

## Dashboard structure

- `app/page.tsx` composes the homepage.
- `src/widgets/dashboard/` contains the responsive layout, project links and email copy action.
- `src/shared/config/content/` holds the profile, projects and contact details.

---

## Tech Stack

- Next.js 16.5, React 19.3, TypeScript 7.0, CSS Modules
- Bun (`bun@1.4.5`)
- Vercel (Analytics, Speed Insights)
- Oxlint (TypeScript and React checks)

---

## Deployment

Deploy on Vercel: `vercel.json` contains `bunVersion: 1.4.x` — ensure Vercel uses Bun v1.4+.  
Build command: `bun run build`.

---

## Contributing

- Run `bun run lint` before PRs (`.oxlintrc.json`).
- PRs: fork → branch → PR.

---

## Contact

- Website: [ktkv.me](https://ktkv.me)
- GitHub: [github.com/kotru21/kotikov](https://github.com/kotru21/kotikov)
- LinkedIn: [linkedin.com/in/arseni-batura](https://www.linkedin.com/in/arseni-batura/)
- Email: [inbox@ktkv.me](mailto:inbox@ktkv.me)
