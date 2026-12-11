import { social } from "./social";

const jobTitle = "SOC-аналитик";
const employer = "hoster.by";
const givenName = "Арсений";
const familyName = "Котиков";

export const personData = {
  name: "Arsenij Kotikov",
  nameRu: `${givenName} ${familyName}`,
  givenName,
  familyName,
  nickname: "Kotikov",
  jobTitle,
  employer,
  roleLine: `${jobTitle} в ${employer}`,
  description:
    "Расследую инциденты и пишу инструменты для анализа журналов Windows и проверки безопасности кода.",
  location: "Беларусь",
  education: "Информационная безопасность, выпуск 2028",
  university: "БГУИР",
  ctfCertificates: [
    { name: "CubeCTF 2026", issued: "октябрь 2026" },
    { name: "KubCTF Autumn 2026", issued: "октябрь 2026" },
    { name: "Kaspersky CTF 2026", issued: "август 2026" },
  ],
  experience: [
    {
      company: employer,
      logo: "/companies/hoster-by.png",
      role: jobTitle,
      period: "2026 — сейчас",
      description:
        "Разбираю алерты, журналы и сетевой трафик при расследовании инцидентов. Участвую в инициативах по безопасной разработке.",
    },
    {
      company: "Innowise",
      logo: "/companies/innowise.png",
      role: "Frontend-стажёр",
      period: "июнь — ноябрь 2025",
      description:
        "Собрал библиотеку React-компонентов со Storybook и приложение для резюме на TypeScript и GraphQL.",
    },
  ],
  url: "https://ktkv.me",
  sameAs: [social.github.url, social.linkedin.url, social.habr.url],
  email: social.email.address,
  skills: [
    "SOC",
    "AppSec",
    "Incident Response",
    "Digital Forensics",
    "SAST",
    "OWASP Top 10",
    "Python",
    "TypeScript",
    "React",
    "FastAPI",
  ],
} as const;
