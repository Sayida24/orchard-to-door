"use client";

import Image from "next/image";
import Link from "next/link";
import { dict } from "@/lib/i18n";
import { ui } from "@/lib/ui";
import { useLanguage } from "@/components/language-provider";

const VARIETIES = {
  en: [
    {
      name: "Himsagar",
      description: "Known for its sweet flavour and smooth texture.",
      image: "/images/himsagar.jpeg",
      season: "Popular variety",
    },
    {
      name: "Langra",
      description: "A much-loved mango with a distinctive taste.",
      image: "/images/langra.jpeg",
      season: "Traditional favourite",
    },
    {
      name: "Amrapali",
      description: "Very sweet, with deep orange flesh.",
      image: "/images/amrapali.jpeg",
      season: "Summer favourite",
    },
  ],
  bn: [
    {
      name: "হিমসাগর",
      description: "মিষ্টি স্বাদ ও আঁশহীন মসৃণ শাঁসের জন্য পরিচিত।",
      image: "/images/himsagar.jpeg",
      season: "জনপ্রিয় জাত",
    },
    {
      name: "ল্যাংড়া",
      description: "অনন্য সুগন্ধ ও স্বাদের ঐতিহ্যবাহী আম।",
      image: "/images/langra.jpeg",
      season: "ঐতিহ্যবাহী পছন্দ",
    },
    {
      name: "আম্রপালি",
      description: "খুব মিষ্টি এবং গাঢ় কমলা রঙের রসালো শাঁস।",
      image: "/images/amrapali.jpeg",
      season: "গ্রীষ্মের সেরা",
    },
  ],
} as const;

const STEPS = {
  en: [
    {
      number: "01",
      title: "Discover the harvest",
      description: "Explore mango varieties and learn about the harvest batches.",
      icon: "🌳",
    },
    {
      number: "02",
      title: "See your mango box",
      description: "Preview your packed box and learn about its quality checks.",
      icon: "📦",
    },
    {
      number: "03",
      title: "Verify your box",
      description: "Use your box QR code to check its journey and details.",
      icon: "🔎",
    },
  ],
  bn: [
    {
      number: "০১",
      title: "বাগানের সংগ্রহ দেখুন",
      description: "আমের জাত ও আজকের সংগ্রহ করা ব্যাচের তথ্য দেখুন।",
      icon: "🌳",
    },
    {
      number: "০২",
      title: "আপনার বক্স দেখে নিন",
      description: "প্যাক করা বক্স ও মান যাচাইয়ের ফলাফল আগে থেকেই দেখুন।",
      icon: "📦",
    },
    {
      number: "০৩",
      title: "কিউআর কোডে যাচাই করুন",
      description: "বক্সের কিউআর কোড স্ক্যান করে যাত্রা ও মান যাচাইয়ের তথ্য দেখুন।",
      icon: "🔎",
    },
  ],
} as const;

export function HomeContent() {
  const { locale } = useLanguage();
  const t = dict(locale).home;
  const varieties = VARIETIES[locale];
  const steps = STEPS[locale];

  return (
    <main className="orchard-leaf-bg min-h-screen bg-[#FFFDF7]">
      {/* Hero section */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 md:grid-cols-2">
        <div>
          <span className="inline-flex rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800">
            {t.badge}
          </span>

          <h1 className="mt-6 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-6xl">
            {t.heroLead}
            <span className="text-amber-600">{t.heroAccent}</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-stone-600 sm:text-lg">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/customer" className={ui.button}>
              {t.exploreBtn}
            </Link>

            <Link href="/login" className={ui.buttonSecondary}>
              {t.haveAccountBtn}
            </Link>
          </div>

          <p className="mt-5 text-sm text-stone-500">
            {t.heroNote}
          </p>
        </div>

        {/* Decorative mango showcase */}
        <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FFE9A8] via-[#FFF3CC] to-[#E5F0C9] p-8">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/40" />
          <div className="absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-green-700/10" />

          <div className="relative text-center">
            <Image
              src="/images/amrapali.jpeg"
              alt="Freshly picked ripe mangoes on mango leaves"
              width={176}
              height={176}
              className="mx-auto h-36 w-36 rounded-full object-cover shadow-lg ring-4 ring-white sm:h-44 sm:w-44"
            />
            <p className="mt-5 text-xl font-extrabold text-green-900">
              {t.showcaseTitle}
            </p>
            <p className="mt-2 text-sm text-green-800">
              {t.showcaseSub}
            </p>
          </div>

          <div className="absolute left-5 top-5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-green-900 shadow-sm">
            🌿 {t.tagFresh}
          </div>

          <div className="absolute bottom-5 right-5 rounded-xl bg-white/80 px-3 py-2 text-xs font-semibold text-amber-800 shadow-sm">
            ✨ {t.tagBetter}
          </div>
        </div>
      </section>

      {/* Variety section */}
      <section className="bg-[#F7F5EA] px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="text-sm font-bold tracking-widest text-amber-700">
              {t.varietiesKicker}
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
              {t.varietiesTitle}
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-stone-600">
              {t.varietiesSub}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {varieties.map((variety) => (
              <article
                key={variety.name}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-40 overflow-hidden rounded-xl bg-amber-100">
                  <Image
                    src={variety.image}
                    alt={`${variety.name} mangoes`}
                    fill
                    sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <p className="mt-5 text-xs font-bold uppercase tracking-wider text-amber-700">
                  {variety.season}
                </p>

                <h3 className="mt-2 text-xl font-bold text-stone-900">
                  {variety.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-stone-600">
                  {variety.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="text-center">
          <p className="text-sm font-bold tracking-widest text-amber-700">
            {t.howKicker}
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-4xl">
            {t.howTitle}
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            {t.howSub}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((step) => (
            <article
              key={step.number}
              className="rounded-2xl border border-stone-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-4xl">{step.icon}</span>
                <span className="text-sm font-bold text-amber-600">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 text-xl font-bold text-stone-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-stone-600">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="mx-4 mb-12 rounded-3xl bg-[#285B38] px-6 py-12 text-center text-white sm:mx-6 sm:px-10">
        <h2 className="text-3xl font-extrabold sm:text-4xl">
          {t.ctaTitle}
        </h2>

        <p className="mx-auto mt-4 max-w-xl leading-7 text-green-100">
          {t.ctaSub}
        </p>

        <Link
          href="/register"
          className="mt-7 inline-flex rounded-xl bg-amber-400 px-6 py-3 font-bold text-stone-900 transition hover:bg-amber-300"
        >
          {t.ctaBtn}
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 px-4 py-6 text-center text-sm text-stone-500">
        {t.footer}
      </footer>
    </main>
  );
}