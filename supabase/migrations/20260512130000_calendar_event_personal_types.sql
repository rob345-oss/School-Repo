-- Growth personal calendar: extend event type enum (school types unchanged).

alter type public.calendar_event_type add value if not exists 'personal';
alter type public.calendar_event_type add value if not exists 'appointment';
alter type public.calendar_event_type add value if not exists 'focus';
