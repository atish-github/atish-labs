create table app_user (
  id            bigint generated always as identity primary key,
  username      varchar(100) not null unique,
  password_hash varchar(255) not null,
  role          varchar(20)  not null,
  created_at    timestamptz  not null
);

create table refresh_token (
  id         bigint generated always as identity primary key,
  user_id    bigint      not null references app_user (id) on delete cascade,
  family     uuid        not null,             -- one login; revoked as a whole
  token_hash char(64)    not null unique,      -- SHA-256; the token itself is never stored
  expires_at timestamptz not null,
  used_at    timestamptz                       -- set when exchanged for a new one
);
create index refresh_token_family on refresh_token (family);
create index refresh_token_expiry on refresh_token (expires_at);
