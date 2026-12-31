import { ProjectList } from "../shared/ui/ProjectList";
import type { Route } from "./+types/labs";
import page from "../styles/page.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Labs | Atish Labs" },
  { name: "description", content: "Projects I build and deploy, from small experiments to full apps." },
];

export default function Labs() {
  return (
    <>
      <section className={page.stack}>
        <h1 className={page.title}>Labs</h1>
        <p className={page.lead}>
          Projects I build and deploy, from small experiments to full apps. More are on the way.
        </p>
      </section>
      <ProjectList titleAs="h2" />
    </>
  );
}
