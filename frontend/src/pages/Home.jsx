import heroImage from "../assets/hero.jpeg";
import Gallery from "../components/Gallery";
import { Link } from "react-router-dom";
import {
  Search,
  BriefcaseBusiness,
  FileCheck2,
  ArrowRight,
  MapPin,
  Sparkles,
} from "lucide-react";

const features = [
  {
    title: "Find Jobs",
    text: "Explore opportunities from companies looking for talent like you.",
    icon: Search,
    number: "01",
  },
  {
    title: "Post Jobs",
    text: "Share vacancies and connect with candidates who match your needs.",
    icon: BriefcaseBusiness,
    number: "02",
  },
  {
    title: "Apply Easily",
    text: "Build your profile, apply to jobs, and track your applications.",
    icon: FileCheck2,
    number: "03",
  },
];

export default function Home() {
  return (
    <div className="w-full overflow-x-hidden bg-[#f7f9fc]">
      {/* HERO SECTION */}
      <section className="relative w-full overflow-hidden bg-white">
        <div className="mx-auto grid w-full max-w-[1600px] items-center gap-10 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:px-14 lg:py-24 2xl:px-20">
          {/* LEFT CONTENT */}
          <div className="text-center lg:text-left">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700 sm:text-sm">
              <Sparkles size={16} />
              Your career journey starts here
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl xl:text-7xl">
              Find work that
              <span className="block text-blue-600">moves you forward.</span>
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg lg:mx-0">
              Discover opportunities, connect with employers, and take the next
              step in your career with JobHunt.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                to="/register"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white transition hover:bg-blue-700"
              >
                Get Started
                <ArrowRight size={18} />
              </Link>

              <Link
                to="/login"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-7 py-3 font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
              >
                Login
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-5 text-sm text-slate-500 lg:justify-start">
              <span className="flex items-center gap-2">
                <Search size={17} className="text-blue-600" />
                Find opportunities
              </span>

              <span className="flex items-center gap-2">
                <MapPin size={17} className="text-blue-600" />
                Explore jobs near you
              </span>
            </div>
          </div>

          {/* RIGHT VISUAL */}
          <div className="relative mx-auto w-full max-w-xl">
            <img
              src={heroImage}
              alt="Professionals working together in an office"
              fetchPriority="high"
              className="aspect-4/3 w-full rounded-[28px] object-cover shadow-xl shadow-blue-100"
            />
            <div className="absolute bottom-4 left-4 flex items-center gap-3 rounded-2xl bg-white/95 p-4 shadow-lg">
              <BriefcaseBusiness size={24} className="text-blue-600" />
              <div>
                <p className="font-semibold text-slate-900">
                  Your next opportunity
                </p>
                <p className="text-sm text-slate-500">
                  Discover, connect and grow
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="w-full px-5 py-14 sm:px-8 sm:py-20 lg:px-14">
        <div className="mx-auto w-full max-w-[1600px]">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              How JobHunt Works
            </p>

            <h2 className="mt-3 text-3xl font-bold text-slate-900 sm:text-4xl">
              Everything you need to move forward
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Whether you're searching for your next role or hiring new talent,
              JobHunt makes the process easier.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3 lg:gap-8">
            {features.map(({ title, text, icon: Icon, number }) => (
              <article
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-lg sm:p-8"
              >
                <div className="mb-7 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                    <Icon size={27} />
                  </div>

                  <span className="text-3xl font-bold text-slate-100">
                    {number}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900">{title}</h3>

                <p className="mt-3 leading-7 text-slate-600">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Gallery />

      {/* FINAL CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:px-14">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 px-6 py-10 text-center sm:px-10 lg:flex-row lg:py-12 lg:text-left">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Ready for your next opportunity?
            </h2>

            <p className="mt-3 text-slate-300">
              Create your JobHunt account and start exploring.
            </p>
          </div>

          <Link
            to="/register"
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-7 py-3 font-semibold text-slate-900 transition hover:bg-blue-50 sm:w-auto"
          >
            Join JobHunt
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  );
}