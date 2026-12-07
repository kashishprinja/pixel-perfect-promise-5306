import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JourneySteps } from "@/components/scentify/JourneySteps";
import { OptionCard } from "@/components/scentify/OptionCard";
import { PerfumeBottle } from "@/components/scentify/PerfumeBottle";
import { CONCENTRATIONS, familyById, noteById } from "@/lib/catalog";
import { QUIZ, profileTitle, recommendFromQuiz } from "@/lib/quiz";
import { actions, useScentify } from "@/lib/store";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Fragrance Quiz — Find Your Signature | SCENTIFY" },
      { name: "description", content: "Answer six questions on personality, mood, occasion, family, intensity and longevity to receive your personal fragrance profile." },
      { property: "og:title", content: "Fragrance Quiz — Find Your Signature | SCENTIFY" },
      { property: "og:description", content: "Six questions to your personal fragrance profile." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quiz,
});

function Quiz() {
  const { quiz } = useScentify();
  const navigate = useNavigate();
  const step = Math.min(quiz.step, QUIZ.length - 1);
  const q = QUIZ[step]!;
  const answer = quiz.answers[q.key];
  const progress = quiz.completed ? 100 : Math.round((step / QUIZ.length) * 100);

  const choose = (value: string) => {
    actions.setQuizAnswer(q.key, value);
    setTimeout(() => {
      if (step < QUIZ.length - 1) actions.setQuizStep(step + 1);
    }, 320);
  };

  return (
    <div className="container-luxe pt-8 md:pt-12">
      <JourneySteps current="/quiz" />

      <div className="mx-auto mt-12 max-w-3xl">
        <div className="flex items-center justify-between text-[0.66rem] uppercase tracking-[0.22em] text-muted-foreground">
          <span>{quiz.completed ? "Your profile" : `Question ${step + 1} of ${QUIZ.length}`}</span>
          <span>{progress}%</span>
        </div>
        <div className="mt-3 h-px w-full bg-border" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-px bg-gold-gradient transition-all duration-700" style={{ width: `${progress}%` }} />
        </div>

        {quiz.completed ? (
          <QuizResult
            onStudio={() => {
              actions.setDraft(recommendFromQuiz(quiz.answers));
              navigate({ to: "/studio" });
            }}
          />
        ) : (
          <div key={q.key} className="animate-fade-up">
            <p className="eyebrow mt-14">{q.eyebrow}</p>
            <h1 className="mt-4 text-4xl leading-tight md:text-6xl">{q.title}</h1>
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              {q.options.map((o) => (
                <OptionCard key={o.value} selected={answer === o.value} onClick={() => choose(o.value)} title={o.label} subtitle={o.hint} className="p-5" />
              ))}
            </div>
            <div className="mt-10 flex items-center justify-between">
              <Button variant="quiet" disabled={step === 0} onClick={() => actions.setQuizStep(step - 1)}>
                <ArrowLeft /> Back
              </Button>
              {step < QUIZ.length - 1 ? (
                <Button variant="luxe" size="lg" disabled={!answer} onClick={() => actions.setQuizStep(step + 1)}>
                  Next <ArrowRight />
                </Button>
              ) : (
                <Button variant="gold" size="lg" disabled={!answer} onClick={() => actions.completeQuiz()}>
                  Reveal my profile <ArrowRight />
                </Button>
              )}
            </div>
            <p className="mt-10 text-center text-xs text-muted-foreground">
              Already know your fragrance preference?{" "}
              <Link to="/studio" className="text-foreground underline underline-offset-4">Go straight to the Studio</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function QuizResult({ onStudio }: { onStudio: () => void }) {
  const { quiz } = useScentify();
  const rec = recommendFromQuiz(quiz.answers);
  const family = familyById(quiz.answers.family ?? "");
  const conc = CONCENTRATIONS.find((c) => c.id === rec.concentration);

  return (
    <div className="mt-14 grid items-center gap-10 animate-fade-up md:grid-cols-[1fr_1.2fr]">
      <div className="mx-auto w-56 animate-float md:w-full">
        <PerfumeBottle creation={rec} />
      </div>
      <div>
        <p className="eyebrow">Your fragrance profile</p>
        <h1 className="mt-4 text-5xl leading-[1.02] md:text-6xl">
          <em>{profileTitle(quiz.answers)}</em>
        </h1>
        <p className="mt-5 leading-relaxed text-muted-foreground">
          {family?.description} We've composed a starting blend in an {conc?.label} — {conc?.longevity} of wear — ready for
          you to refine in the Studio.
        </p>
        <dl className="mt-8 space-y-3 border-y border-border py-6 text-sm">
          {(["top", "heart", "base"] as const).map((t) => (
            <div key={t} className="flex justify-between gap-6">
              <dt className="eyebrow">{t} notes</dt>
              <dd className="font-display text-lg">{rec[t].map((id) => noteById(id)?.name).join(" · ")}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
          {QUIZ.map((q) => (
            <span key={q.key}>
              {q.eyebrow}: <span className="text-foreground">{q.options.find((o) => o.value === quiz.answers[q.key])?.label ?? "—"}</span>
            </span>
          ))}
        </div>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Button variant="gold" size="xl" onClick={onStudio}>
            Open in Perfume Studio <ArrowRight />
          </Button>
          <Button variant="quiet" size="xl" onClick={() => actions.resetQuiz()}>
            <RotateCcw /> Retake quiz
          </Button>
        </div>
      </div>
    </div>
  );
}
