import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useBlocker, useNavigate } from "react-router";
import { z } from "zod";
import { problemOf } from "../../shared/api/errors";
import { Button } from "../../shared/ui/Button";
import { ConfirmDialog } from "../../shared/ui/ConfirmDialog";
import { TextArea, TextField } from "../../shared/ui/Field";
import { Markdown } from "../../shared/ui/Markdown";
import form from "../../styles/form.module.css";
import page from "../../styles/page.module.css";
import {
  useCreatePostMutation,
  useDeletePostMutation,
  useSetPublishedMutation,
  useUpdatePostMutation,
  type AdminPost,
  type PostForm,
} from "./adminPostsApi";
import { slugify } from "./slugify";

const text = (max: number) =>
  z.string().trim().min(1, "Required").max(max, `Use at most ${max.toLocaleString("en")} characters`);

const schema = z.object({
  title: text(160),
  slug: text(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lower-case letters, digits and hyphens"),
  topic: text(40),
  summary: text(300),
  bodyMarkdown: text(100_000),
});

const empty: PostForm = { title: "", slug: "", topic: "", summary: "", bodyMarkdown: "" };

function toForm({ title, slug, topic, summary, bodyMarkdown }: PostForm): PostForm {
  return { title, slug, topic, summary, bodyMarkdown };
}

/** Creates a post, or edits the given one. */
export function PostEditor({ post }: { post?: AdminPost }) {
  const navigate = useNavigate();
  const [create] = useCreatePostMutation();
  const [update] = useUpdatePostMutation();
  const [setPublished] = useSetPublishedMutation();
  const [remove] = useDeletePostMutation();
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; isError: boolean }>();

  const { register, handleSubmit, watch, setValue, setError, reset, formState } =
    useForm<PostForm>({
      resolver: zodResolver(schema),
      defaultValues: post ? toForm(post) : empty,
    });
  const { errors, isDirty, dirtyFields } = formState;

  // Unsaved work: ask before leaving, whether inside the app or by closing the tab
  const leaving = useRef(false);
  useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !leaving.current &&
      currentLocation.pathname !== nextLocation.pathname &&
      !window.confirm("Leave without saving your changes?"),
  );
  useEffect(() => {
    if (!isDirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  async function run(work: () => Promise<string | undefined>) {
    setBusy(true);
    setMessage(undefined);
    try {
      const done = await work();
      if (done) setMessage({ text: done, isError: false });
    } catch (e) {
      const problem = problemOf(e);
      for (const [field, error] of Object.entries(problem.fields)) {
        setError(field as keyof PostForm, { message: error });
      }
      setMessage({ text: problem.message, isError: true });
    } finally {
      setBusy(false);
    }
  }

  const save = (publish: boolean) =>
    handleSubmit((values) =>
      run(async () => {
        const saved = post
          ? await update({ id: post.id, form: values }).unwrap()
          : await create(values).unwrap();
        reset(toForm(saved));
        try {
          if (publish) await setPublished({ id: saved.id, published: true }).unwrap();
        } finally {
          // The post exists now, even if publishing failed: edit it from here on
          if (!post) {
            leaving.current = true;
            await navigate(`/admin/posts/${saved.id}`, { replace: true });
          }
        }
        return publish ? "Published." : "Saved.";
      }),
    );

  const isLive = Boolean(post?.publishedAt);
  const title = register("title", {
    onChange: (e: { target: { value: string } }) => {
      // Suggest an address until it is edited or the post exists
      if (!post && !dirtyFields.slug) setValue("slug", slugify(e.target.value));
    },
  });

  return (
    <form className={form.form} data-wide onSubmit={save(false)} noValidate>
      <TextField label="Title" error={errors.title?.message} {...title} />
      <TextField
        label="Address"
        hint={
          isLive
            ? "This post is live. Changing its address breaks existing links."
            : "The last part of the link: /blog/…"
        }
        autoCapitalize="none"
        error={errors.slug?.message}
        {...register("slug")}
      />
      <TextField
        label="Topic"
        hint="For example: Security"
        error={errors.topic?.message}
        {...register("topic")}
      />
      <TextArea
        label="Summary"
        rows={2}
        hint="Shown in the post list, up to 300 characters."
        error={errors.summary?.message}
        {...register("summary")}
      />
      {/* hidden, not removed, so the text keeps its undo history */}
      <div hidden={preview}>
        <TextArea
          label="Text (Markdown)"
          rows={18}
          error={errors.bodyMarkdown?.message}
          {...register("bodyMarkdown")}
        />
      </div>
      {preview && (
        <section aria-label="Preview">
          <Markdown>{watch("bodyMarkdown") || "Nothing to preview yet."}</Markdown>
        </section>
      )}

      {message && (
        <p
          role={message.isError ? "alert" : "status"}
          className={message.isError ? form.error : undefined}
        >
          {message.text}
        </p>
      )}

      <div className={page.row}>
        <Button type="submit" variant={isLive ? "solid" : "ghost"} disabled={busy}>
          {isLive ? "Save" : "Save draft"}
        </Button>
        {!isLive && (
          <Button onClick={save(true)} disabled={busy}>
            Publish
          </Button>
        )}
        <Button variant="ghost" aria-pressed={preview} onClick={() => setPreview(!preview)}>
          {preview ? "Edit text" : "Preview"}
        </Button>
        {post && isLive && (
          <Button
            variant="ghost"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await setPublished({ id: post.id, published: false }).unwrap();
                return "The post is a draft again.";
              })
            }
          >
            Unpublish
          </Button>
        )}
        {post && (
          <ConfirmDialog
            trigger={
              <Button variant="danger" disabled={busy}>
                Delete
              </Button>
            }
            title="Delete this post?"
            description={`“${post.title}” will be deleted for good.`}
            action="Delete post"
            onConfirm={() =>
              run(async () => {
                leaving.current = true;
                try {
                  await remove(post.id).unwrap();
                } catch (e) {
                  leaving.current = false;
                  throw e;
                }
                await navigate("/admin", { replace: true });
                return undefined;
              })
            }
          />
        )}
        {post && isLive && <Link to={`/blog/${post.slug}`}>View post</Link>}
      </div>
    </form>
  );
}
