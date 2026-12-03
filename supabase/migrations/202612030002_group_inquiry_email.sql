alter table public.group_inquiries
  add column if not exists receipt_email_status text not null default 'not_sent',
  add column if not exists receipt_sent_at timestamptz,
  add column if not exists reply_content text,
  add column if not exists reply_email_status text not null default 'not_sent',
  add column if not exists replied_at timestamptz,
  add column if not exists reply_email_error text;

alter table public.group_inquiries
  alter column receipt_email_status set default 'pending';

alter table public.group_inquiries
  drop constraint if exists group_inquiries_receipt_email_status_check,
  add constraint group_inquiries_receipt_email_status_check
    check (receipt_email_status in ('pending', 'sending', 'sent', 'failed', 'not_sent'));

alter table public.group_inquiries
  drop constraint if exists group_inquiries_reply_email_status_check,
  add constraint group_inquiries_reply_email_status_check
    check (reply_email_status in ('not_sent', 'sending', 'sent', 'failed'));

create index if not exists group_inquiries_created_at_idx
  on public.group_inquiries (created_at desc);
