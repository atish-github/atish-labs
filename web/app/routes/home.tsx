import { StatusCard } from "../features/status/StatusCard";
import { profile } from "../shared/profile";
import { Tag } from "../shared/ui/Tag";
import type { Route } from "./+types/home";
import styles from "./home.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Atish Labs" },
  {
    name: "description",
    content: "Notes on design decisions, things I am learning, and small apps I ship along the way.",
  },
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
        <p className={styles.lead}>
          Notes on design decisions, things I am learning, and small apps I ship along the way.
        </p>
      </section>
      <section className={styles.section}>
        <h2>Under the hood</h2>
        <div className={styles.grid}>
          <StatusCard />
        </div>
      </section>
    </>
  );
}
