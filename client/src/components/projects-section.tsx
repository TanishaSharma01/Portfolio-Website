import { FileText, Github } from 'lucide-react';
import Reveal from './reveal';

const projects = [
  {
    title: 'Breast Cancer Detection using Meta Learning and ANN',
    description: 'Advanced hybrid model integrating meta-learning, neural networks, and ensemble approaches for exceptional 99%+ performance.',
    image: 'https://images.unsplash.com/photo-1631563020241-09beac7791b7?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['Tensorflow', 'Meta Learning', 'ANN', 'Python'],
    document: 'https://drive.google.com/file/d/1cE2tbwN9Q_0xS-5MXlJhm8_Yu2A4wBl4/view?usp=sharing',
  },
  {
    title: 'AI Plant Care Assistant',
    description: 'AI-powered plant care system with image recognition (CLIP), semantic search (SBERT + FAISS), and conversational AI (Ollama) for plant identification, care recommendations, and problem diagnosis through natural language processing.',
    image: 'https://images.unsplash.com/photo-1463320898484-cdee8141c787?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['Ollama', 'Fast API', 'Python'],
    github: 'https://github.com/TanishaSharma01/AI-Plant-Care-Assistant',
  },
  {
    title: 'Remote Rocket Test Stand Control System',
    description: 'Full-stack wireless control system enabling safe rocket engine testing from 1km distance with real-time monitoring, automated sequences, and safety interlocks.',
    image: 'https://images.unsplash.com/photo-1517976487492-5750f3195933?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['React', 'Python', 'Raspberry Pi'],
    github: 'https://github.com/ANU-Rocketry/control-panel',
  },
  {
    title: 'MAGIC Gamma Telescope Classification',
    description: 'Developed 88% accurate binary classification system for gamma ray detection using MAGIC telescope dataset (19K instances), implementing 5 ML algorithms with neural network optimization.',
    image: 'https://images.unsplash.com/photo-1538370965046-79c0d6907d47?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['Jupyter Notebook', 'TensorFlow', 'Python'],
    github: 'https://github.com/TanishaSharma01/MAGIC-Telescope',
  },
  {
    title: 'Banking Application',
    description: 'Distributed banking application using Spring Boot microservices architecture with customer management, account operations (deposits/withdrawals), service discovery (Eureka), API gateway, and centralized configuration management.',
    image: 'https://images.unsplash.com/photo-1462045504115-6c1d931f07d1?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['Java 17', 'SpringBoot', 'MySQL'],
    github: 'https://github.com/TanishaSharma01/Banking-App',
  },
  {
    title: 'Product Community Website',
    description: 'Full-stack e-commerce platform with user authentication, product browsing, and review system enabling customers to view products and submit feedback for community-driven product evaluation.',
    image: 'https://images.unsplash.com/photo-1558202257-f0ce3681fd5c?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    technologies: ['Java 17', 'Angular', 'MySQL'],
    github: 'https://github.com/TanishaSharma01/Product-Community-Website',
  },
];

export default function ProjectsSection() {
  return (
    <section id="projects" className="page-section">
      <Reveal>
        <h2 className="section-title">Projects &amp; publications</h2>
        <p className="mt-3 text-xl text-muted-foreground">
          Showcasing my latest work and contributions to the tech community
        </p>
      </Reveal>
      <div className="mt-10 grid gap-x-10 gap-y-14 md:grid-cols-2">
        {projects.map((project) => (
          <Reveal key={project.title}>
            <article>
              <img
                src={project.image}
                alt=""
                loading="lazy"
                className="aspect-[16/9] w-full rounded-2xl bg-muted object-cover"
              />
              <h3 className="mt-5 text-2xl leading-snug">{project.title}</h3>
              <p className="mt-2">{project.description}</p>
              <p className="mt-2 text-muted-foreground">{project.technologies.join(', ')}</p>
              <a
                href={project.document ?? project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.document ? 'Read the paper' : 'View the code'}: ${project.title}`}
                className="text-link mt-3 inline-flex items-center gap-2 py-1"
              >
                {project.document ? <FileText className="h-5 w-5" /> : <Github className="h-5 w-5" />}
                {project.document ? 'Read the paper' : 'View the code'}
              </a>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
