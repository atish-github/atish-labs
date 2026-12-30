import { Link, useSearchParams } from "react-router";
import {
  feedbackTypes,
  useGetInboxQuery,
  useMarkReadMutation,
  type FeedbackItem,
} from "../../features/feedback/feedbackApi";
import { formatDate } from "../../shared/formatDate";
import { Button } from "../../shared/ui/Button";
import { Pager } from "../../shared/ui/Pager";
import page from "../../styles/page.module.css";
import tabs from "./layout.module.css";
import styles from "./feedback.module.css";

export default function Inbox() {
  const [params] = useSearchParams();
  const list = {
    unread: params.get("show") === "unread",
    page: Math.max(0, (Number.parseInt(params.get("page") ?? "1", 10) || 1) - 1),
  };
  const { data, isLoading, refetch } = useGetInboxQuery(list, { refetchOnMountOrArgChange: true });
  const [markRead] = useMarkReadMutation();

  return (
    <>
      <div className={page.between}>
        <h1>Inbox</h1>
        <nav aria-label="Filter" className={tabs.tabs}>
          <Link to="/admin/feedback" aria-current={list.unread ? undefined : "page"}>
            All
          </Link>
          <Link to="?show=unread" aria-current={list.unread ? "page" : undefined}>
            Unread
          </Link>
        </nav>
      </div>
      {isLoading ? (
        <p role="status">Loading messages…</p>
      ) : !data ? (
        <div className={page.stack} role="alert">
          <p>The messages could not be loaded.</p>
          <Button onClick={() => refetch()}>Try again</Button>
        </div>
      ) : data.items.length === 0 ? (
        <p>{list.unread ? "No unread messages." : "No messages yet."}</p>
      ) : (
        <ul className={styles.list}>
          {data.items.map((item) => (
            <li key={item.id}>
              <Message item={item} onOpen={() => markRead({ id: item.id, list })} />
            </li>
          ))}
        </ul>
      )}
      <Pager page={list.page} totalPages={data?.totalPages ?? 0} />
    </>
  );
}

function Message({ item, onOpen }: { item: FeedbackItem; onOpen: () => void }) {
  const unread = !item.readAt;
  return (
    <details
      className={styles.message}
      data-unread={unread || undefined}
      onToggle={(e) => e.currentTarget.open && unread && onOpen()}
    >
      <summary>
        <span className={styles.preview}>
          {unread && <span className={styles.badge}>New</span>}
          {item.message}
        </span>
        <span className={page.muted}>
          {feedbackTypes[item.type]} · {formatDate(item.createdAt)}
        </span>
      </summary>
      <p className={styles.text}>{item.message}</p>
      {(item.name || item.email) && (
        <p className={page.muted}>
          From {item.name ?? "unknown"}
          {item.email && (
            <>
              , <a href={`mailto:${item.email}`}>{item.email}</a>
            </>
          )}
        </p>
      )}
    </details>
  );
}
