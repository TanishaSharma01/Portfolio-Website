import Reveal from './reveal';

const languages = [
  { name: 'Java', level: 95 },
  { name: 'Python', level: 90 },
  { name: 'TypeScript', level: 85 },
  { name: 'Javascript', level: 75 },
];

const skillCategories = [
  {
    title: 'Frontend Development',
    skills: [
      'Angular', 'React.js', 'Vue.js', 'Sass/SCSS', 'Tailwind CSS', 'Bootstrap'
    ],
  },
  {
    title: 'Backend Development',
    skills: [
      'Java', 'Python', 'Node.js', 'Express.js', 'Spring Boot', 'REST Apis'
    ],
  },
  {
    title: 'Database & Cloud',
    skills: [
      'MongoDB', 'PostgreSQL', 'MySQL', 'AWS', 'Google Cloud', 'Azure'
    ],
  },
  {
    title: 'Development Tools',
    skills: [
      'Git/GitHub', 'Postman', 'Swagger', 'SonarQube','Docker', 'MLflow'
    ],
  },
  {
    title: 'DevOps & Infrastructure',
    skills: [
      'Kubernetes', 'Jenkins', 'Terraform', 'Ansible', 'CI/CD', 'Prometheus', 'Grafana', 'GitOps'
    ],
  },
];

export default function SkillsSection() {
  return (
    <section id="skills" className="bg-muted transition-colors duration-500">
      <div className="page-section">
        <Reveal>
          <h2 className="section-title">Skills</h2>
          <p className="mt-3 text-xl text-muted-foreground">Technologies and tools I use to bring ideas to life</p>
        </Reveal>
        <div className="mt-10 grid gap-12 md:grid-cols-[1fr_1.7fr] md:gap-20">
          <Reveal>
            <h3 className="text-2xl">Programming Languages</h3>
            <ul className="mt-5 space-y-5">
              {languages.map((language) => (
                <li key={language.name}>
                  <div className="flex justify-between">
                    <span>{language.name}</span>
                    <span className="text-muted-foreground">{language.level}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-border" aria-hidden="true">
                    <div className="h-full rounded-full bg-[var(--koi)]" style={{ width: `${language.level}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <dl className="divide-y">
              {skillCategories.map((category) => (
                <div key={category.title} className="gap-6 py-4 first:pt-0 sm:grid sm:grid-cols-[13rem_1fr]">
                  <dt className="text-xl">{category.title}</dt>
                  <dd className="mt-1 text-muted-foreground sm:mt-0">{category.skills.join(', ')}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
