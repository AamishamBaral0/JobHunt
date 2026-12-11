const sections = [
  { title: "1. Acceptance of Terms", text: "By creating an account on JobHunt, you agree to follow these terms. If you do not agree, please do not use the platform." },
  { title: "2. User Accounts", text: "You are responsible for keeping your login details secure and for all activity under your account. Information you provide must be accurate." },
  { title: "3. Job Seekers", text: "Job seekers must provide truthful information in their profiles and applications. JobHunt does not guarantee employment." },
  { title: "4. Employers", text: "Employers must post genuine job openings. Fake, misleading, or discriminatory job posts will be removed." },
  { title: "5. Privacy", text: "We store your personal data securely and only use it to run the platform. We do not sell your data to third parties." },
  { title: "6. Prohibited Use", text: "You may not use JobHunt for spam, fraud, harassment, or any illegal activity." },
  { title: "7. Termination", text: "We may suspend or delete accounts that violate these terms." },
  { title: "8. Changes", text: "These terms may be updated. Continued use of JobHunt means you accept the updated terms." },
];

export default function Terms() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold mb-2">Terms and Conditions</h1>
      <p className="text-gray-500 mb-8">Last updated: {new Date().toLocaleDateString()}</p>

      <div className="bg-white p-8 rounded-xl shadow-sm space-y-6">
        {sections.map((s) => (
          <div key={s.title}>
            <h2 className="text-xl font-semibold mb-2">{s.title}</h2>
            <p className="text-gray-700">{s.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}