import { FeedbackForm } from "../features/feedback/FeedbackForm";
import type { Route } from "./+types/contact";
import page from "../styles/page.module.css";

export const meta: Route.MetaFunction = () => [
  { title: "Contact | Atish Labs" },
  { name: "description", content: "Send feedback, ask for a topic, or say hello." },
];

export default function Contact() {
  return (
    <>
      <section className={page.stack}>
        <h1 className={page.title}>Contact</h1>
        <p className={page.lead}>
          Send feedback, ask for a topic you would like me to write about, or say hello.
        </p>
      </section>
      <FeedbackForm />
    </>
  );
}
