import { profile } from "../shared/profile";
import { ButtonLink } from "../shared/ui/Button";
import { Card } from "../shared/ui/Card";
import { Tag } from "../shared/ui/Tag";
import type { Route } from "./+types/about";
import page from "../styles/page.module.css";
import styles from "./about.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "About | Atish Labs" },
  {
    name: "description",
    content: `${profile.name}, ${profile.title} with ${profile.experience} of experience in Java, Spring Boot and React.`,
  },
];

export default function About() {
  return (
    <>
      <section className={page.stack}>
        <h1 className={page.title}>About me</h1>
        <p className={page.lead}>
          I am {profile.name}, a technical lead working mainly with Java, Spring Boot and React. I
          care most about performance, stability and clear ownership of the systems I build.
        </p>
        <ButtonLink variant="ghost" to={profile.linkedIn} rel="me">
          LinkedIn profile
        </ButtonLink>
      </section>

      <div className={styles.facts}>
        <Card variant="feature">
          <h2 className={styles.label}>Current role</h2>
          <p className={styles.fact}>{profile.title}</p>
          <p>{profile.company}</p>
        </Card>
        <Card>
          <h2 className={styles.label}>Total experience</h2>
          <p className={styles.fact}>{profile.experience}</p>
          <p>In software development</p>
        </Card>
      </div>

      <section className={page.stack}>
        <h2>Skills</h2>
        <dl className={styles.skills}>
          {profile.skills.map(({ area, items }) => (
            <div key={area} className={styles.skill}>
              <dt>{area}</dt>
              <dd className={styles.tags}>
                {items.map((item) => (
                  <Tag key={item}>{item}</Tag>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={page.stack}>
        <h2>Education</h2>
        <p>
          <strong>{profile.education.degree}</strong>
          <br />
          {profile.education.school}
        </p>
      </section>

      <section className={page.stack}>
        <h2>Outside work</h2>
        <p>{profile.interests.join(", ")}</p>
      </section>
    </>
  );
}
