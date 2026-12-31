import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import styles from "./Markdown.module.css";

/** Wide code and tables scroll sideways, so the keyboard must be able to reach them. */
const components: Components = {
  pre: ({ node: _, ...props }) => <pre tabIndex={0} {...props} />,
  table: ({ node: _, ...props }) => <table tabIndex={0} {...props} />,
};

/**
 * Shows Markdown safely: raw HTML is never rendered, and unsafe link
 * protocols such as javascript: are removed (react-markdown defaults).
 */
export function Markdown({ children }: { children: string }) {
  return (
    <div className={styles.prose}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
