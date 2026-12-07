import type { Metadata } from 'next';
import Markdown from 'react-markdown';
import SmallBlock from '../components/SmallBlock/SmallBlock';
import projects from '@/data/projects.json';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: '𝙞𝒇𝙪✱ projects',
  description: 'Everything hosted under ifuxyl.dev.',
};

const shortDate = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split('-');
  return `${month}.${day}.${year.slice(-2)}`;
};

const tagsOf = (project: { language: string | null; topics: string[] }) =>
  [project.language ?? '', ...project.topics]
    .map((tag) => tag.toLowerCase())
    .filter((tag, i, all) => tag && all.indexOf(tag) === i);

export default function Projects() {
  return (
    <div>
      <h1>Projects</h1>
      <p>
        Everything living under <code>ifuxyl.dev/</code>, pulled from GitHub at
        build time — newest activity first.
      </p>
      {projects.map((project) => (
        <section
          key={project.name}
          id={project.name}
          className={styles.project}
        >
          <div className={styles.smallHeading}>
            <SmallBlock>{shortDate(project.pushedAt)}</SmallBlock>
            <div className={styles.divider} />
          </div>
          <h4 className={styles.title}>
            <a href={project.url}>{project.name}</a>
          </h4>
          <div className={styles.body}>
            {project.intro.length > 0 ? (
              <Markdown>{project.intro.join('\n\n')}</Markdown>
            ) : (
              <p>{project.description}</p>
            )}
          </div>
          <div className={styles.links}>
            <a href={project.url}>visit ifuxyl.dev/{project.name} →</a>
            <a href={project.source}>source</a>
          </div>
          <div className={styles.tags}>
            {tagsOf(project).map((tag) => (
              <div key={tag} className={styles.tag}>
                <p>{tag}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
