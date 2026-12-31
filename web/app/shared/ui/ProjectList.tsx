import { profile } from "../profile";
import { Card } from "./Card";
import { Tag } from "./Tag";
import page from "../../styles/page.module.css";
import styles from "./ProjectList.module.css";

/** Every project in the profile; add new ones there. */
export function ProjectList({ titleAs: Title = "h3" }: { titleAs?: "h2" | "h3" }) {
  return (
    <div className={styles.projects}>
      {profile.projects.map((project) => (
        <Card key={project.name} interactive>
          <Title>
            <a href={project.url}>{project.name}</a>
          </Title>
          <p>{project.summary}</p>
          <div className={page.row}>
            {project.stack.map((item) => (
              <Tag key={item}>{item}</Tag>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}
