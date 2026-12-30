import { PostList } from "../features/blog/PostList";
import { profile } from "../shared/profile";
import { ButtonLink } from "../shared/ui/Button";
import { Card } from "../shared/ui/Card";
import { Tag } from "../shared/ui/Tag";
import type { Route } from "./+types/home";
import page from "../styles/page.module.css";
import styles from "./home.module.css";

const tagline =
  "Notes on design decisions, things I am learning, and small apps I ship along the way.";

export const meta: Route.MetaFunction = () => [
  { title: "Atish Labs" },
  { name: "description", content: tagline },
];

export default function Home() {
  return (
    <>
      <section className={styles.hero}>
        <Tag>
          {profile.title}, {profile.experience} of experience
        </Tag>
        <h1 className={styles.title}>
          I build <em>web applications</em> with Java, Spring and React.
        </h1>
        <p className={page.lead}>{tagline}</p>
        <div className={page.row}>
          <ButtonLink to="/blog">Read the blog</ButtonLink>
          <ButtonLink to="/about" variant="ghost">
            About me
          </ButtonLink>
        </div>
      </section>

      <section className={page.stack}>
        <h2>Latest posts</h2>
        <PostList size={3} />
      </section>

      <section className={page.stack}>
        <h2>Projects</h2>
        <div className={styles.projects}>
          {profile.projects.map((project) => (
            <Card key={project.name} interactive>
              <h3>
                <a href={project.url}>{project.name}</a>
              </h3>
              <p>{project.summary}</p>
              <div className={page.row}>
                {project.stack.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </section>
    </>
  );
}
