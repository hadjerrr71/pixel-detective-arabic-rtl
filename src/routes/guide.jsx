import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen, Compass, Gamepad2, Lightbulb, Search } from "lucide-react";
import { locationById, MISSIONS } from "@/lib/game/missions";

export const Route = createFileRoute("/guide")({
  component: GuidePage,
  head: () => ({
    meta: [
      { title: "طريقة اللعب — المحقق الصغير" },
      { name: "description", content: "تعرف على طريقة الاستكشاف وجمع الأدلة وحل الألغاز." },
    ],
  }),
});

const SECTIONS = [
  { icon: Gamepad2, title: "تحرّك", body: "استخدم ZQSD أو WASD أو الأسهم. حرّك الفأرة لتدوير الكاميرا، واضغط Shift للركض." },
  { icon: Search, title: "اكتشف", body: "اقترب من الضوء واضغط E للتحدث أو فحص شيء أو بدء لغز." },
  { icon: Lightbulb, title: "حلّ الألغاز", body: "افحص الصور، جرّب الأدوات، واحسب الأرقام. إذا تعثّرت، افتح التلميح." },
  { icon: BookOpen, title: "دفتر الأدلة", body: "اجمع الأدلة، اكتب ملاحظاتك، واربط الأدلة التي تساعدك على كشف الحقيقة." },
];

function GuidePage() {
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 grain" />
      <header className="relative z-10 mx-auto flex max-w-4xl items-center justify-between px-6 py-6">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> القائمة
        </Link>
        <span className="flex items-center gap-2 font-heading text-sm"><Compass className="h-4 w-4 text-primary" /> دليل المحقق</span>
        <Link to="/missions" className="text-sm text-muted-foreground transition hover:text-primary">القضايا</Link>
      </header>
      <main className="relative z-10 mx-auto max-w-4xl px-6 pb-20">
        <p className="label-caps text-primary/80">هيا نبدأ!</p>
        <h1 className="mt-3 font-heading text-4xl sm:text-5xl">كيف تصبح محققًا؟</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">استكشف الأماكن، تحدث مع الشخصيات، واجمع الأدلة. كل لغز يقربك من كشف السر!</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            return <div key={section.title} className="rounded-2xl border border-border/70 bg-card/70 p-5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary"><Icon className="h-4 w-4" /></span>
              <h2 className="mt-3 font-heading text-lg">{section.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </div>;
          })}
        </div>
        <section className="mt-10">
          <h2 className="font-heading text-2xl">أماكن القضايا</h2>
          <ul className="mt-4 divide-y divide-border/60 rounded-2xl border border-border/70 bg-card/50">
            {MISSIONS.map((mission) => <li key={mission.id} className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3">
              <span className="text-sm"><span className="ml-3 font-mono text-xs text-primary/70">{`٠${mission.id}`}</span>{mission.title}</span>
              <span className="text-xs text-muted-foreground">{locationById(mission.location).name}</span>
            </li>)}
          </ul>
        </section>
        <section className="mt-10 rounded-2xl border border-primary/25 bg-primary/5 p-6">
          <h2 className="font-heading text-xl text-primary">سرّ أدوات الصور</h2>
          <p className="mt-3 text-sm leading-relaxed">أداة الفحص شبكة صغيرة من الأرقام. نضرب الأرقام المتقابلة ثم نجمعها. جرّب كاشف الحواف لترى حدود الأشياء في الصورة!</p>
        </section>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/missions" className="btn-gold">اختر قضية</Link>
          <Link to="/" className="btn-ghost-gold">العودة إلى القائمة</Link>
        </div>
      </main>
    </div>
  );
}
