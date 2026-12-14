import { ArrowDownIcon, ArrowUpRightIcon, MapPinIcon } from "@heroicons/react/24/outline";
import Image from "next/image";
import { FaLinkedin } from "react-icons/fa";

import { personData, projectsData, social } from "@/shared/config/content";
import { KMark } from "@/shared/ui/KMark";

import { CopyEmailButton } from "./CopyEmailButton";
import styles from "./Dashboard.module.css";
import { DashboardFrame } from "./DashboardFrame";

export function Dashboard(): React.JSX.Element {
  return (
    <DashboardFrame>
      <header className={styles.header} id="header">
        <div className={styles.signature}>
          <KMark className={styles.mark} />
          <span>ktkv.me</span>
        </div>
        <span className={styles.location}>
          <MapPinIcon aria-hidden="true" />
          {personData.location}
        </span>
      </header>

      <main className={styles.main} id="main-content" tabIndex={-1}>
        <section className={styles.identity} id="about" aria-labelledby="name">
          <h1 className={styles.name} id="name">
            {personData.givenName} <span>{personData.familyName}</span>
          </h1>
          <p className={styles.bio} id="skills">
            <strong>{personData.jobTitle}.</strong> {personData.description}
          </p>
          <div className={styles.contacts} id="contacts">
            <a className={styles.primaryContact} data-grain="" href={social.linkedin.url}>
              <FaLinkedin aria-hidden="true" />
              Профиль в LinkedIn
            </a>
            <a className={styles.projectsLink} href="#projects">
              Проекты <ArrowDownIcon aria-hidden="true" />
            </a>
            <div className={styles.email}>
              <a className={styles.mailLink} href={social.email.mailto}>
                {personData.email}
              </a>
              <CopyEmailButton email={personData.email} />
            </div>
          </div>
        </section>

        <section className={styles.experience} id="experience" aria-labelledby="experience-heading">
          <h2 className={styles.sectionHeading} id="experience-heading">
            Опыт работы
          </h2>
          <ul className={styles.jobs}>
            {personData.experience.map((job) => (
              <li className={styles.jobCard} data-grain="" key={job.company}>
                <div className={styles.jobHeader}>
                  <h3>
                    <Image
                      src={job.logo}
                      alt=""
                      width={32}
                      height={32}
                      unoptimized
                      className={styles.jobLogo}
                    />
                    {job.company}
                  </h3>
                  <span>{job.period}</span>
                </div>
                <p className={styles.jobRole}>{job.role}</p>
                <p className={styles.jobSummary}>{job.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.sidebar}>
          <section id="projects" aria-labelledby="projects-heading" tabIndex={-1}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionHeading} id="projects-heading">
                Проекты
              </h2>
              <a className={styles.sectionLink} href={social.github.repositories}>
                Все проекты на GitHub <ArrowUpRightIcon aria-hidden="true" />
              </a>
            </div>
            <ul>
              {projectsData.map((project) => (
                <li key={project.repoUrl}>
                  <a className={styles.project} data-grain="" href={project.repoUrl}>
                    <h3 className={styles.projectName}>{project.title}</h3>
                    <span className={styles.projectSummary}>{project.summary}</span>
                    <ArrowUpRightIcon aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section id="ctf" aria-labelledby="ctf-heading">
            <div className={styles.sectionHeader}>
              <div className={styles.ctfHeading}>
                <h2 className={styles.sectionHeading} id="ctf-heading">
                  CTF
                </h2>
                <span>{personData.ctfTeam}</span>
              </div>
              <a className={styles.sectionLink} href={social.linkedin.certifications}>
                Сертификаты в LinkedIn <ArrowUpRightIcon aria-hidden="true" />
              </a>
            </div>
            <ul className={styles.ctfList}>
              {personData.ctfResults.map((ctf) => (
                <li key={ctf.name}>
                  <span>{ctf.name}</span>
                  <span className={styles.ctfResult}>
                    <strong>{ctf.place}</strong> {ctf.detail}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <footer className={styles.footer}>
        <dl className={styles.education}>
          <dt>Образование</dt>
          <dd>
            {personData.university} · {personData.education}
          </dd>
        </dl>
        <nav className={styles.socials} aria-label="Профили">
          <a href={social.habr.url}>
            Habr <ArrowUpRightIcon aria-hidden="true" />
          </a>
        </nav>
      </footer>
    </DashboardFrame>
  );
}
