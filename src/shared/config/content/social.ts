const githubProfile = "https://github.com/kotru21";
const linkedinProfile = "https://www.linkedin.com/in/arseni-batura/";

export const social = {
  github: {
    url: githubProfile,
    repositories: `${githubProfile}?tab=repositories`,
  },
  habr: {
    url: "https://habr.com/ru/users/kotru21/articles/",
  },
  linkedin: {
    url: linkedinProfile,
    certifications: `${linkedinProfile}details/certifications/`,
  },
  email: {
    address: "inbox@ktkv.me",
    mailto: "mailto:inbox@ktkv.me",
  },
} as const;
