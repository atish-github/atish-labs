import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { problemOf } from "../../shared/api/errors";
import { Button } from "../../shared/ui/Button";
import { SelectField, TextArea, TextField } from "../../shared/ui/Field";
import form from "../../styles/form.module.css";
import { feedbackTypes, useSendFeedbackMutation, type FeedbackForm as Values } from "./feedbackApi";

const schema = z.object({
  type: z.enum(["CONTENT_REQUEST", "FEEDBACK", "MESSAGE"]),
  message: z.string().trim().min(1, "Write a message").max(2000, "Use at most 2,000 characters"),
  name: z.string().trim().max(100, "Use at most 100 characters"),
  email: z.union([z.literal(""), z.email("Enter a valid email address").max(254)]),
  website: z.string(),
});

export function FeedbackForm() {
  const [send, { isLoading, isSuccess, error, reset: sendAnother }] = useSendFeedbackMutation();
  const { register, handleSubmit, reset, setError, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "FEEDBACK", message: "", name: "", email: "", website: "" },
  });
  const { errors } = formState;

  if (isSuccess) {
    return (
      <div className={form.form}>
        <p role="status">Thank you. Your message has been sent.</p>
        <Button variant="ghost" onClick={sendAnother}>
          Send another
        </Button>
      </div>
    );
  }

  const submit = handleSubmit(async (values) => {
    try {
      await send(values).unwrap();
      reset();
    } catch (e) {
      for (const [field, message] of Object.entries(problemOf(e).fields)) {
        setError(field as keyof Values, { message });
      }
    }
  });

  return (
    <form className={form.form} onSubmit={submit} noValidate>
      <SelectField label="Type" {...register("type")}>
        {Object.entries(feedbackTypes).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <TextArea
        label="Message"
        rows={6}
        maxLength={2000}
        error={errors.message?.message}
        {...register("message")}
      />
      <TextField
        label="Name (optional)"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextField
        label="Email (optional)"
        type="email"
        autoComplete="email"
        hint="Only needed if you would like a reply."
        error={errors.email?.message}
        {...register("email")}
      />
      <div className={form.honeypot} aria-hidden="true">
        <label>
          Leave this empty
          <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>
      {error && (
        <p role="alert" className={form.error}>
          {problemOf(error).message}
        </p>
      )}
      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Sending…" : "Send"}
      </Button>
    </form>
  );
}
