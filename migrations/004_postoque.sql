-- Articles that PostOQue sent, so sending one again changes the same article.
create table postoque_article (
  id text primary key, article_id bigint references article on delete set null,
  sent_hash text not null default '', sent_at bigint not null default 0
);
