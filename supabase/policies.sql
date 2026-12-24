-- Row Level Security Policies
-- Run this in Supabase SQL Editor after creating tables.
-- Safe to run again: it replaces every policy on the tables below.
--
-- Signed-in users can read and change only their own rows. Signed-out visitors
-- have no table access. Server code that needs more uses the service role key,
-- which bypasses these policies and must never reach the browser.

-- Remove existing policies on these tables
DO $$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
    AND tablename IN (
      'users',
      'chat_sessions',
      'chat_messages',
      'charts',
      'csvs',
      'collections',
      'collection_items',
      'reports'
    )
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, p.tablename);
  END LOOP;
END $$;

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.charts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.csvs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collection_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

-- Signed-out visitors have no table access
REVOKE ALL ON public.users FROM anon;
REVOKE ALL ON public.chat_sessions FROM anon;
REVOKE ALL ON public.chat_messages FROM anon;
REVOKE ALL ON public.charts FROM anon;
REVOKE ALL ON public.csvs FROM anon;
REVOKE ALL ON public.collections FROM anon;
REVOKE ALL ON public.collection_items FROM anon;
REVOKE ALL ON public.reports FROM anon;

-- Users
CREATE POLICY "users_select_own" ON public.users
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = id);

CREATE POLICY "users_insert_own" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "users_update_own" ON public.users
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = id)
  WITH CHECK ((select auth.uid()) = id);

CREATE POLICY "users_delete_own" ON public.users
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = id);

-- Chat sessions
CREATE POLICY "chat_sessions_select_own" ON public.chat_sessions
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "chat_sessions_insert_own" ON public.chat_sessions
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "chat_sessions_update_own" ON public.chat_sessions
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "chat_sessions_delete_own" ON public.chat_sessions
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Chat messages
CREATE POLICY "chat_messages_select_own" ON public.chat_messages
  FOR SELECT TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = (select auth.uid())
    ));

CREATE POLICY "chat_messages_insert_own" ON public.chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
      SELECT 1 FROM public.chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = (select auth.uid())
    ));

CREATE POLICY "chat_messages_update_own" ON public.chat_messages
  FOR UPDATE TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = (select auth.uid())
    ))
  WITH CHECK (EXISTS (
      SELECT 1 FROM public.chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = (select auth.uid())
    ));

CREATE POLICY "chat_messages_delete_own" ON public.chat_messages
  FOR DELETE TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.chat_sessions
      WHERE chat_sessions.id = chat_messages.session_id
      AND chat_sessions.user_id = (select auth.uid())
    ));

-- Charts
CREATE POLICY "charts_select_own" ON public.charts
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "charts_insert_own" ON public.charts
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "charts_update_own" ON public.charts
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "charts_delete_own" ON public.charts
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Csvs
CREATE POLICY "csvs_select_own" ON public.csvs
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "csvs_insert_own" ON public.csvs
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "csvs_update_own" ON public.csvs
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "csvs_delete_own" ON public.csvs
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Collections
CREATE POLICY "collections_select_own" ON public.collections
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "collections_insert_own" ON public.collections
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "collections_update_own" ON public.collections
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "collections_delete_own" ON public.collections
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);

-- Collection items
CREATE POLICY "collection_items_select_own" ON public.collection_items
  FOR SELECT TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = (select auth.uid())
    ));

CREATE POLICY "collection_items_insert_own" ON public.collection_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
      SELECT 1 FROM public.collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = (select auth.uid())
    ));

CREATE POLICY "collection_items_update_own" ON public.collection_items
  FOR UPDATE TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = (select auth.uid())
    ))
  WITH CHECK (EXISTS (
      SELECT 1 FROM public.collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = (select auth.uid())
    ));

CREATE POLICY "collection_items_delete_own" ON public.collection_items
  FOR DELETE TO authenticated
  USING (EXISTS (
      SELECT 1 FROM public.collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = (select auth.uid())
    ));

-- Reports
CREATE POLICY "reports_select_own" ON public.reports
  FOR SELECT TO authenticated
  USING ((select auth.uid()) = user_id);

CREATE POLICY "reports_insert_own" ON public.reports
  FOR INSERT TO authenticated
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "reports_update_own" ON public.reports
  FOR UPDATE TO authenticated
  USING ((select auth.uid()) = user_id)
  WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "reports_delete_own" ON public.reports
  FOR DELETE TO authenticated
  USING ((select auth.uid()) = user_id);
