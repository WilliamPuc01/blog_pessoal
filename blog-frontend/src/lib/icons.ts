/**
 * Ícones que o admin pode escolher para links e stacks da página Sobre.
 * O banco guarda só a chave (ex.: "react"); aqui ela vira o componente.
 * Para oferecer um ícone novo, adicione uma entrada (https://react-icons.github.io/react-icons/).
 */
import type { IconType } from "react-icons";
import { FaAws, FaJava } from "react-icons/fa";
import { LuCode, LuGithub, LuGlobe, LuInstagram, LuLinkedin, LuMail, LuYoutube } from "react-icons/lu";
import {
  SiAngular,
  SiC,
  SiCplusplus,
  SiCss,
  SiDjango,
  SiDocker,
  SiDotnet,
  SiExpress,
  SiFastapi,
  SiFigma,
  SiFirebase,
  SiFlutter,
  SiGit,
  SiGithubactions,
  SiGo,
  SiGraphql,
  SiHtml5,
  SiJavascript,
  SiJest,
  SiKotlin,
  SiKubernetes,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNestjs,
  SiNextdotjs,
  SiNginx,
  SiNodedotjs,
  SiPhp,
  SiPostgresql,
  SiPostman,
  SiPrisma,
  SiPython,
  SiReact,
  SiRedis,
  SiRust,
  SiSharp,
  SiSpringboot,
  SiSupabase,
  SiSvelte,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
  SiVite,
  SiVuedotjs,
  SiX,
} from "react-icons/si";

export interface IconOption {
  key: string;
  label: string;
  icon: IconType;
}

export const LINK_ICONS: IconOption[] = [
  { key: "github", label: "GitHub", icon: LuGithub },
  { key: "linkedin", label: "LinkedIn", icon: LuLinkedin },
  { key: "email", label: "E-mail", icon: LuMail },
  { key: "x", label: "X / Twitter", icon: SiX },
  { key: "instagram", label: "Instagram", icon: LuInstagram },
  { key: "youtube", label: "YouTube", icon: LuYoutube },
  { key: "website", label: "Site", icon: LuGlobe },
];

export const STACK_ICONS: IconOption[] = [
  { key: "typescript", label: "TypeScript", icon: SiTypescript },
  { key: "javascript", label: "JavaScript", icon: SiJavascript },
  { key: "python", label: "Python", icon: SiPython },
  { key: "java", label: "Java", icon: FaJava },
  { key: "kotlin", label: "Kotlin", icon: SiKotlin },
  { key: "go", label: "Go", icon: SiGo },
  { key: "rust", label: "Rust", icon: SiRust },
  { key: "csharp", label: "C#", icon: SiSharp },
  { key: "c", label: "C", icon: SiC },
  { key: "cpp", label: "C++", icon: SiCplusplus },
  { key: "php", label: "PHP", icon: SiPhp },
  { key: "html", label: "HTML", icon: SiHtml5 },
  { key: "css", label: "CSS", icon: SiCss },
  { key: "react", label: "React", icon: SiReact },
  { key: "nextjs", label: "Next.js", icon: SiNextdotjs },
  { key: "vue", label: "Vue", icon: SiVuedotjs },
  { key: "angular", label: "Angular", icon: SiAngular },
  { key: "svelte", label: "Svelte", icon: SiSvelte },
  { key: "tailwind", label: "Tailwind CSS", icon: SiTailwindcss },
  { key: "vite", label: "Vite", icon: SiVite },
  { key: "flutter", label: "Flutter", icon: SiFlutter },
  { key: "nodejs", label: "Node.js", icon: SiNodedotjs },
  { key: "express", label: "Express", icon: SiExpress },
  { key: "nestjs", label: "NestJS", icon: SiNestjs },
  { key: "fastapi", label: "FastAPI", icon: SiFastapi },
  { key: "django", label: "Django", icon: SiDjango },
  { key: "spring", label: "Spring Boot", icon: SiSpringboot },
  { key: "dotnet", label: ".NET", icon: SiDotnet },
  { key: "graphql", label: "GraphQL", icon: SiGraphql },
  { key: "prisma", label: "Prisma", icon: SiPrisma },
  { key: "postgresql", label: "PostgreSQL", icon: SiPostgresql },
  { key: "mysql", label: "MySQL", icon: SiMysql },
  { key: "mongodb", label: "MongoDB", icon: SiMongodb },
  { key: "redis", label: "Redis", icon: SiRedis },
  { key: "firebase", label: "Firebase", icon: SiFirebase },
  { key: "supabase", label: "Supabase", icon: SiSupabase },
  { key: "aws", label: "AWS", icon: FaAws },
  { key: "docker", label: "Docker", icon: SiDocker },
  { key: "kubernetes", label: "Kubernetes", icon: SiKubernetes },
  { key: "nginx", label: "Nginx", icon: SiNginx },
  { key: "vercel", label: "Vercel", icon: SiVercel },
  { key: "linux", label: "Linux", icon: SiLinux },
  { key: "git", label: "Git", icon: SiGit },
  { key: "githubactions", label: "GitHub Actions", icon: SiGithubactions },
  { key: "jest", label: "Jest", icon: SiJest },
  { key: "postman", label: "Postman", icon: SiPostman },
  { key: "figma", label: "Figma", icon: SiFigma },
];

const ALL = new Map([...LINK_ICONS, ...STACK_ICONS].map((o) => [o.key, o.icon]));

/** Componente do ícone pela chave; desconhecida ou vazia -> ícone genérico. */
export function iconFor(key: string | null | undefined, fallback: IconType = LuCode): IconType {
  return (key && ALL.get(key)) || fallback;
}
