import { Link } from "react-router-dom";

const features = [
  { title: "Find Jobs", text: "Browse openings from companies hiring right now." },
  { title: "Post Jobs", text: "Employers can list vacancies and reach the right talent." },
  { title: "Apply Easily", text: "One profile, quick applications, track everything." },
];

export default function Home() {
  return (
    <div>
      <section className="max-w-6xl mx-auto px-4 py-20 text-center">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Find your next job with <span className="text-blue-600">JobHunt</span>
        </h1>
        <p className="text-lg text-gray-600 mb-8">

          Connecting job seekers and employers in one simple platform.
        </p>
        <div className="flex justify-center gap-4">
          <Link to="/register" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Get Started</Link>
          <Link to="/login" className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50">Login</Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-20 grid md:grid-cols-3 gap-6">
        {features.map((f) => (
          <div key={f.title} className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-xl font-semibold mb-2">{f.title}</h3>
            <p className="text-gray-600">{f.text}</p>
          </div>
        ))}
      </section>

    </div>
  );
}