create table feedback (
  id         bigint generated always as identity primary key,
  type       varchar(20)   not null,   -- CONTENT_REQUEST, FEEDBACK, MESSAGE
  message    varchar(2000) not null,   -- plain text, escaped on display
  name       varchar(100),             -- optional
  email      varchar(254),             -- optional
  created_at timestamptz   not null default now(),
  read_at    timestamptz               -- null means unread
);
-- small index that serves the unread count and filter
create index feedback_unread on feedback (created_at desc) where read_at is null;
