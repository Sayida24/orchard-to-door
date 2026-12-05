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
      <section className="mx-auto grid max-w-[1760px] items-center gap-10 px-4 pb-14 pt-6 sm:px-6 sm:pb-16 sm:pt-8 md:grid-cols-2 lg:gap-16 lg:px-12">
        <div>
          <span className="inline-flex rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800 sm:text-base">
            {t.badge}
          </span>

          <h1 className="mt-6 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-stone-900 sm:text-4xl lg:text-5xl">
            {t.heroLead}
            <span className="text-amber-600">{t.heroAccent}</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-600 sm:text-xl sm:leading-9 xl:text-2xl xl:leading-10">
            {t.heroDesc}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/customer" className={`${ui.button} sm:px-7 sm:py-3.5 sm:text-lg`}>
              {t.exploreBtn}
            </Link>

            <Link href="/login" className={`${ui.buttonSecondary} sm:px-6 sm:py-3.5 sm:text-lg`}>
              {t.haveAccountBtn}
            </Link>
          </div>

          <p className="mt-5 text-base text-stone-500 sm:text-lg">
            {t.heroNote}
          </p>
        </div>

        {/* Decorative mango showcase */}
        <div className="relative flex min-h-[320px] lg:min-h-[380px] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#FFE9A8] via-[#FFF3CC] to-[#E5F0C9] px-8 pb-20 pt-16">
          <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/40" />
          <div className="absolute -bottom-16 -left-12 h-56 w-56 rounded-full bg-green-700/10" />

          <div className="relative text-center">
            <Image
              src="/images/mango-tree.jpg"
              alt="Mangoes hanging on a mango tree"
              width={256}
              height={256}
              className="mx-auto h-40 w-40 rounded-full object-cover shadow-lg ring-4 ring-white sm:h-52 sm:w-52 xl:h-64 xl:w-64"
            />
            <p className="mt-6 text-xl font-extrabold text-green-900 sm:text-2xl xl:text-3xl">
              {t.showcaseTitle}
            </p>
            <p className="mt-3 text-base text-green-800 sm:text-lg xl:text-xl">
              {t.showcaseSub}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-sm font-semibold text-green-900 sm:text-base">
              <span className="rounded-full bg-white/70 px-3 py-1.5">🌳 {t.journeyOrchard}</span>
              <span aria-hidden="true" className="text-green-800/50">→</span>
              <span className="rounded-full bg-white/70 px-3 py-1.5">📱 {t.journeyQr}</span>
              <span aria-hidden="true" className="text-green-800/50">→</span>
              <span className="rounded-full bg-white/70 px-3 py-1.5">🏠 {t.journeyDoor}</span>
            </div>
          </div>

          <div className="absolute left-5 top-5 rounded-xl bg-white/80 px-4 py-2.5 text-sm font-semibold text-green-900 shadow-sm sm:text-base">
            🌿 {t.tagFresh}
          </div>

          <div className="absolute bottom-5 right-5 rounded-xl bg-white/80 px-4 py-2.5 text-sm font-semibold text-amber-800 shadow-sm sm:text-base">
            ✨ {t.tagBetter}
          </div>
        </div>
      </section>

      {/* Variety section */}
      <section className="bg-[#F7F5EA] px-4 py-16 sm:px-6 lg:px-12">
        <div className="mx-auto max-w-[1664px]">
          <div className="text-center">
            <p className="text-sm font-bold tracking-widest text-amber-700 sm:text-base">
              {t.varietiesKicker}
            </p>

            <h2 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-5xl">
              {t.varietiesTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-600 sm:text-xl">
              {t.varietiesSub}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 md:grid-cols-3">
            {varieties.map((variety) => (
              <article
                key={variety.name}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-40 overflow-hidden rounded-xl bg-amber-100 xl:h-56">
                  <Image
                    src={variety.image}
                    alt={`${variety.name} mangoes`}
                    fill
                    sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>

                <p className="mt-5 text-sm font-bold uppercase tracking-wider text-amber-700">
                  {variety.season}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-stone-900">
                  {variety.name}
                </h3>

                <p className="mt-2 text-base leading-7 text-stone-600 sm:text-lg">
                  {variety.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-[1760px] px-4 py-16 sm:px-6 sm:py-20 lg:px-12">
        <div className="text-center">
          <p className="text-sm font-bold tracking-widest text-amber-700 sm:text-base">
            {t.howKicker}
          </p>

          <h2 className="mt-3 text-3xl font-extrabold text-stone-900 sm:text-5xl">
            {t.howTitle}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-lg text-stone-600 sm:text-xl">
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
                <span className="text-5xl">{step.icon}</span>
                <span className="text-base font-bold text-amber-600">
                  {step.number}
                </span>
              </div>

              <h3 className="mt-6 text-2xl font-bold text-stone-900">
                {step.title}
              </h3>

              <p className="mt-3 text-base leading-7 text-stone-600 sm:text-lg">
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Final call to action */}
      <section className="mx-auto mb-12 max-w-[1760px] px-4 sm:px-6 lg:px-12">
        <div className="rounded-3xl bg-[#285B38] px-6 py-12 text-center text-white sm:px-10">
        <h2 className="text-3xl font-extrabold sm:text-5xl">
          {t.ctaTitle}
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-lg leading-8 text-green-100 sm:text-xl">
          {t.ctaSub}
        </p>

        <Link
          href="/register"
          className="mt-7 inline-flex rounded-xl bg-amber-400 px-7 py-3.5 text-lg font-bold text-stone-900 transition hover:bg-amber-300"
        >
          {t.ctaBtn}
        </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-stone-200 px-4 py-6 text-center text-base text-stone-500">
        {t.footer}
      </footer>
    </main>
  );
}