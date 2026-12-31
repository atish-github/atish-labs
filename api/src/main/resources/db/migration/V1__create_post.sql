create table post (
  id            bigint generated always as identity primary key,
  slug          varchar(120)  not null unique,
  title         varchar(160)  not null,
  topic         varchar(40)   not null,
  summary       varchar(300)  not null,
  body_markdown text          not null,
  published_at  timestamptz,                -- null means draft
  created_at    timestamptz   not null,
  updated_at    timestamptz   not null
);
-- serves the public list, newest first
create index post_published on post (published_at desc, id desc) where published_at is not null;
