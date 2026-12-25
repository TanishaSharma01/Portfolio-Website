import type { ReactNode } from 'react';
import Reveal from './reveal';

const workExperience = [
  {
    title: 'Software Developer, Propulsion Team',
    company: 'ANU Rocketry',
    period: '2025 - Present',
    description: 'Enhanced remote rocket test stand control system featuring React frontend and Python backend on Raspberry Pi for safe 1km+ wireless operations.',
    technologies: ['Python', 'React', 'Raspberry Pi'],
  },
  {
    title: 'Associate Engineer',
    company: 'Nagarro',
    period: '2023 - 2025',
    description: 'Designed scalable microservices architecture using Java Spring Boot, API Gateway, Eureka Server with 30% scalability and 40% reliability improvements.',
    technologies: ['Java', 'Spring Boot', 'AWS'],
  },
  {
    title: 'Subject Matter Expert',
    company: 'Chegg India',
    period: '2021 - 2022',
    description: 'Provided high-quality solutions to complex computer science questions, improving content accuracy and student comprehension through detailed explanations and examples.',
    technologies: ['Java', 'Algorithms', 'Formal Language and Automata Theory'],
  },
];

const education = [
  {
    degree: 'Master of Computing',
    school: 'Australian National University (ANU), Australia',
    period: '2025 - Present',
    description: 'Specializing in Machine Learning. Studied Computer Vision, Structured Programming, Software Construction, Design Patterns, and Human-Computer Interaction for comprehensive computing expertise.',
    achievements: ['GPA: 6.00/7.00', 'Distinction'],
  },
  {
    degree: 'Bachelor of Technology in Computer Science and Engineering',
    school: 'Guru Nanak Dev University, Amritsar, India',
    period: '2019 - 2023',
    description: 'Comprehensive study of software development principles, algorithms, and data structures. Published research in machine learning for breast cancer detection using neural networks.',
    achievements: ['GPA: 8.57'],
  },
];

const certifications = [
  { name: 'Silver League, Cloud Skills Boost', company: 'Google Cloud' },
  { name: 'Deep Learning Specialization', company: 'Coursera' },
  { name: 'ML Summer School', company: 'Amazon' }
];

type EntryProps = { title: string; place: string; period: string; description: string; children: ReactNode };

function Entry({ title, place, period, description, children }: EntryProps) {
  return (
    <li>
      <Reveal>
        <h4 className="text-xl leading-snug">{title}</h4>
        <p className="text-muted-foreground">
          {place}, {period}
        </p>
        <p className="mt-2">{description}</p>
        <p className="mt-2 text-muted-foreground">{children}</p>
      </Reveal>
    </li>
  );
}

export default function ExperienceSection() {
  return (
    <section id="experience" className="bg-muted transition-colors duration-500">
      <div className="page-section">
        <Reveal>
          <h2 className="section-title">Experience &amp; education</h2>
          <p className="mt-3 text-xl text-muted-foreground">
            My journey through professional development and academic achievements
          </p>
        </Reveal>
        <div className="mt-10 grid gap-14 md:grid-cols-2 md:gap-20">
          <div>
            <h3 className="border-b pb-3 text-3xl">Work</h3>
            <ol className="mt-6 space-y-10">
              {workExperience.map((job) => (
                <Entry key={job.title} title={job.title} place={job.company} period={job.period} description={job.description}>
                  {job.technologies.join(', ')}
                </Entry>
              ))}
            </ol>
          </div>
          <div>
            <h3 className="border-b pb-3 text-3xl">Education</h3>
            <ol className="mt-6 space-y-10">
              {education.map((edu) => (
                <Entry key={edu.degree} title={edu.degree} place={edu.school} period={edu.period} description={edu.description}>
                  {edu.achievements.join(', ')}
                </Entry>
              ))}
            </ol>
            <h3 className="mt-14 border-b pb-3 text-3xl">Certifications</h3>
            <ul className="mt-4 space-y-2">
              {certifications.map((cert) => (
                <li key={cert.name} className="flex justify-between gap-6">
                  <span>{cert.name}</span>
                  <span className="text-right text-muted-foreground">{cert.company}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
