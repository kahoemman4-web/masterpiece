-- ============================================
-- Masterpiece – Initial Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. PROFILES table
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  bio TEXT DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- 2. WORKS table (1 user = 1 work via UNIQUE)
-- ============================================
CREATE TABLE works (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  cover_url TEXT,
  pv_count BIGINT DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,

  CONSTRAINT works_user_id_unique UNIQUE (user_id)
);

ALTER TABLE works ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Works are viewable by everyone"
  ON works FOR SELECT
  USING (true);

CREATE POLICY "Users can create own work"
  ON works FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own work"
  ON works FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own work"
  ON works FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 3. EPISODES table
-- ============================================
CREATE TABLE episodes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  work_id UUID NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  sort_order INTEGER NOT NULL DEFAULT 1,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  pv_count BIGINT DEFAULT 0 NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE episodes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Episodes are viewable by everyone"
  ON episodes FOR SELECT
  USING (true);

CREATE POLICY "Work owners can create episodes"
  ON episodes FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM works WHERE works.id = work_id AND works.user_id = auth.uid()
    )
  );

CREATE POLICY "Work owners can update episodes"
  ON episodes FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM works WHERE works.id = work_id AND works.user_id = auth.uid()
    )
  );

CREATE POLICY "Work owners can delete episodes"
  ON episodes FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM works WHERE works.id = work_id AND works.user_id = auth.uid()
    )
  );

-- ============================================
-- 4. TIMELINE_EVENTS table
-- ============================================
CREATE TABLE timeline_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  work_id UUID NOT NULL REFERENCES works(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('work_created', 'work_title_changed', 'episode_added')),
  meta JSONB DEFAULT '{}'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

ALTER TABLE timeline_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Timeline events are viewable by everyone"
  ON timeline_events FOR SELECT
  USING (true);

-- No direct inserts/updates/deletes allowed (triggers only)
-- Service role can still insert via triggers

-- ============================================
-- 5. FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-create profile on sign up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO public.profiles (id, username, display_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || LEFT(NEW.id::text, 8)),
    COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'username', 'ユーザー')
  );
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Auto-insert timeline on work creation
CREATE OR REPLACE FUNCTION fn_insert_timeline_on_work_insert()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO timeline_events (user_id, work_id, event_type, meta)
  VALUES (NEW.user_id, NEW.id, 'work_created', jsonb_build_object('title', NEW.title));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_work_insert
  AFTER INSERT ON works
  FOR EACH ROW EXECUTE FUNCTION fn_insert_timeline_on_work_insert();

-- Auto-insert timeline on work title change
CREATE OR REPLACE FUNCTION fn_insert_timeline_on_work_update()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.title IS DISTINCT FROM NEW.title THEN
    INSERT INTO timeline_events (user_id, work_id, event_type, meta)
    VALUES (NEW.user_id, NEW.id, 'work_title_changed',
      jsonb_build_object('old_title', OLD.title, 'new_title', NEW.title));
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_work_update
  AFTER UPDATE ON works
  FOR EACH ROW EXECUTE FUNCTION fn_insert_timeline_on_work_update();

-- Auto-insert timeline on episode creation
CREATE OR REPLACE FUNCTION fn_insert_timeline_on_episode_insert()
RETURNS TRIGGER
SECURITY DEFINER SET search_path = public
LANGUAGE plpgsql AS $$
DECLARE
  v_user_id UUID;
BEGIN
  SELECT user_id INTO v_user_id FROM works WHERE id = NEW.work_id;
  INSERT INTO timeline_events (user_id, work_id, event_type, meta)
  VALUES (v_user_id, NEW.work_id, 'episode_added',
    jsonb_build_object('episode_title', NEW.title));
  RETURN NEW;
END;
$$;

CREATE OR REPLACE TRIGGER trg_episode_insert
  AFTER INSERT ON episodes
  FOR EACH ROW EXECUTE FUNCTION fn_insert_timeline_on_episode_insert();

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION fn_update_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION fn_update_timestamp();

CREATE TRIGGER trg_works_updated_at
  BEFORE UPDATE ON works
  FOR EACH ROW EXECUTE FUNCTION fn_update_timestamp();

CREATE TRIGGER trg_episodes_updated_at
  BEFORE UPDATE ON episodes
  FOR EACH ROW EXECUTE FUNCTION fn_update_timestamp();

-- ============================================
-- 6. RPC FUNCTIONS (PV increment)
-- ============================================

CREATE OR REPLACE FUNCTION increment_work_pv(work_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE works SET pv_count = pv_count + 1 WHERE id = work_id;
END;
$$;

CREATE OR REPLACE FUNCTION increment_episode_pv(episode_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE episodes SET pv_count = pv_count + 1 WHERE id = episode_id;
END;
$$;

-- ============================================
-- 7. STORAGE BUCKETS (run in Supabase Dashboard)
-- ============================================
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('covers', 'covers', true);
--
-- CREATE POLICY "Avatar images are publicly accessible"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'avatars');
--
-- CREATE POLICY "Users can upload own avatar"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
--
-- CREATE POLICY "Cover images are publicly accessible"
--   ON storage.objects FOR SELECT
--   USING (bucket_id = 'covers');
--
-- CREATE POLICY "Users can upload own cover"
--   ON storage.objects FOR INSERT
--   WITH CHECK (bucket_id = 'covers' AND auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- 8. INDEXES
-- ============================================
CREATE INDEX idx_works_user_id ON works(user_id);
CREATE INDEX idx_works_pv_count ON works(pv_count DESC);
CREATE INDEX idx_episodes_work_id ON episodes(work_id);
CREATE INDEX idx_episodes_sort_order ON episodes(work_id, sort_order);
CREATE INDEX idx_timeline_events_created_at ON timeline_events(created_at DESC);
CREATE INDEX idx_profiles_username ON profiles(username);
