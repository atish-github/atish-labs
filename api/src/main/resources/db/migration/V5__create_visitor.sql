create table visitor (
  id_hash   bytea primary key,   -- keyed hash of the IP address, never the address itself
  last_seen date  not null
);
-- serves today's count
create index visitor_last_seen on visitor (last_seen);
