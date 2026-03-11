import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Crown, BookOpen, Users, Sparkles, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { WorkWithProfile } from "@/types";

export default async function HomePage() {
  const supabase = await createClient();

  const { data: recentWorks } = await supabase
    .from("works")
    .select(`*, profiles:user_id (username, display_name, avatar_url)`)
    .order("created_at", { ascending: false })
    .limit(6);

  const works = (recentWorks ?? []) as unknown as WorkWithProfile[];

  return (
    <div>
      {/* Hero section */}
      <section className="relative py-20 sm:py-28 overflow-hidden">
        <div className="absolute inset-0 -z-10 hero-gradient" />
        <div className="absolute top-10 right-10 h-64 w-64 rounded-full bg-mp-primary/5 blur-3xl" />
        <div className="absolute bottom-10 left-10 h-48 w-48 rounded-full bg-mp-sub/20 blur-3xl" />

        <div className="relative text-center max-w-3xl mx-auto">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-mp-sub/40 px-4 py-1.5 text-sm font-medium text-mp-gold border border-mp-sub">
            <Crown className="h-4 w-4" />
            一人一作品の小説プラットフォーム
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-mp-text leading-tight">
            生涯の
            <span className="gold-shimmer">最高傑作</span>
            を、
            <br />
            ここに。
          </h1>
          <p className="mt-6 text-lg text-mp-text-muted leading-relaxed max-w-2xl mx-auto">
            Masterpiece は、あなたが人生をかけて創り上げた
            <span className="font-semibold text-mp-text">「たった一つの代表作」</span>
            を額縁に飾るように展示する、新しい小説サイトです。
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <Link href="/auth/register">
              <Button
                size="lg"
                className="gap-2 bg-mp-primary hover:bg-mp-primary-light text-white shadow-lg shadow-mp-primary/25 px-8 h-12 text-base"
              >
                <Sparkles className="h-4 w-4" />
                最高傑作を登録する
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features section */}
      <section className="py-16 border-t border-mp-border-light/50">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            {
              icon: Crown,
              title: "一人一作品",
              desc: "多くの作品を並べるのではなく、あなたの「最高傑作」だけを堂々と展示します。",
            },
            {
              icon: BookOpen,
              title: "美しい読書体験",
              desc: "日本語に最適化されたリーダーで、作品をじっくりと楽しめます。",
            },
            {
              icon: Users,
              title: "作家の代表作が集まる場所",
              desc: "タイムラインとランキングで、今注目の最高傑作を発見できます。",
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group rounded-2xl border border-mp-border-light/60 bg-card p-6 transition-all hover:shadow-lg hover:shadow-mp-primary/5 hover:border-mp-primary/30"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-mp-primary/10 to-mp-sub/30 text-mp-primary group-hover:from-mp-primary group-hover:to-mp-gold group-hover:text-white transition-all">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-mp-text mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-mp-text-muted leading-relaxed">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent works section */}
      {works.length > 0 && (
        <section className="py-16 border-t border-mp-border-light/50">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-mp-text flex items-center gap-2">
                <Star className="h-5 w-5 text-mp-primary" />
                最新の作品
              </h2>
              <p className="text-sm text-mp-text-muted mt-1">
                投稿された最高傑作たち
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {works.map((work) => (
              <Link
                key={work.id}
                href={`/users/${work.profiles?.username}`}
                className="group rounded-xl border border-mp-border-light/60 bg-card p-5 transition-all hover:shadow-lg hover:shadow-mp-primary/5 hover:border-mp-primary/30"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-mp-primary to-mp-gold flex items-center justify-center text-white text-sm font-bold">
                    {work.profiles?.display_name?.[0] ?? "U"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-mp-text truncate">
                      {work.profiles?.display_name}
                    </p>
                    <p className="text-xs text-mp-text-muted">
                      @{work.profiles?.username}
                    </p>
                  </div>
                </div>
                <h3 className="font-bold text-mp-text group-hover:text-mp-primary transition-colors mb-2 line-clamp-2">
                  {work.title}
                </h3>
                {work.description && (
                  <p className="text-sm text-mp-text-muted line-clamp-2 leading-relaxed">
                    {work.description}
                  </p>
                )}
                <div className="mt-3 flex items-center gap-1 text-xs text-mp-primary font-medium group-hover:gap-2 transition-all">
                  読む <ArrowRight className="h-3 w-3" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
