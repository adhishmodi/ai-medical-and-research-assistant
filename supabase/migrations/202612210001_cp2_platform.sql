-- CP2 Platform Migration (Additive & Backwards-Compatible)
-- Preserves existing medical_documents, medical_chunks, and match_medical_chunks from 202609290001_phase8_rag.sql.

-- Enhanced semantic retrieval RPC with metadata filtering and configurable threshold/top-k
create or replace function public.match_medical_chunks_v2(
  query_embedding extensions.vector(768),
  match_threshold float default 0.45,
  match_count int default 8,
  filter_source_type text default null,
  filter_organization text default null,
  filter_year_from text default null,
  filter_year_to text default null
)
returns table (
  id bigint,
  document_id bigint,
  chunk_index int,
  content text,
  similarity float,
  source_url text,
  source_type text,
  organization text,
  title text,
  publication_year text,
  study_type text
)
language sql stable
as $$
  select c.id, c.document_id, c.chunk_index, c.content,
    1 - (c.embedding <=> query_embedding) as similarity,
    d.source_url, d.source_type, d.organization, d.title,
    d.publication_year, d.study_type
  from public.medical_chunks c
  join public.medical_documents d on d.id = c.document_id
  where 1 - (c.embedding <=> query_embedding) >= match_threshold
    and (filter_source_type is null or d.source_type = filter_source_type)
    and (filter_organization is null or d.organization ilike '%' || filter_organization || '%')
    and (filter_year_from is null or (d.publication_year is not null and d.publication_year >= filter_year_from))
    and (filter_year_to is null or (d.publication_year is not null and d.publication_year <= filter_year_to))
  order by c.embedding <=> query_embedding
  limit least(greatest(match_count, 1), 30);
$$;

-- Application users (server-side scrypt password hashes; accessed via server service key only)
create table if not exists public.app_users (
  id text primary key,
  email text not null unique,
  display_name text not null,
  role text not null default 'user' check (role in ('user', 'researcher', 'admin')),
  password_hash text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists app_users_email_idx on public.app_users(lower(email));

-- Multi-turn conversations owned by app_users
create table if not exists public.conversations (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists conversations_user_updated_idx
  on public.conversations(user_id, updated_at desc);

create table if not exists public.conversation_messages (
  id text primary key,
  conversation_id text not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null,
  answer_json jsonb,
  route_category text,
  provider_label text,
  created_at timestamptz not null default now()
);

create index if not exists conversation_messages_conv_created_idx
  on public.conversation_messages(conversation_id, created_at asc);

-- Uploaded research documents owned by app_users
create table if not exists public.uploaded_documents (
  id text primary key,
  user_id text not null references public.app_users(id) on delete cascade,
  filename text not null,
  mime_type text not null,
  size_bytes integer not null check (size_bytes > 0),
  page_count integer,
  word_count integer not null default 0,
  char_count integer not null default 0,
  status text not null default 'ready' check (status in ('processing', 'ready', 'failed')),
  error_message text,
  summary_json jsonb,
  content_hash text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists uploaded_documents_user_created_idx
  on public.uploaded_documents(user_id, created_at desc);

create table if not exists public.uploaded_document_chunks (
  id text primary key,
  document_id text not null references public.uploaded_documents(id) on delete cascade,
  chunk_index integer not null,
  content text not null,
  unique (document_id, chunk_index)
);

-- Privacy-conscious security and administration audit log
create table if not exists public.audit_logs (
  id text primary key,
  actor_user_id text references public.app_users(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  outcome text not null check (outcome in ('success', 'failure')),
  metadata_json jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_logs_created_idx on public.audit_logs(created_at desc);

-- Enable Row Level Security on all tables (privileged server access uses service key)
alter table public.app_users enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_messages enable row level security;
alter table public.uploaded_documents enable row level security;
alter table public.uploaded_document_chunks enable row level security;
alter table public.audit_logs enable row level security;
