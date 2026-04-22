import { auth } from "@/lib/auth";

export default async function DashboardPage() {
  const session = await auth();
  const user = session!.user;

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="mb-2 text-3xl font-bold text-on-secondary">
        Welcome{user.name ? `, ${user.name}` : ""}.
      </h1>
      <p className="mb-8 text-on-secondary/80">
        Signed in as <span className="font-semibold">{user.email}</span> ·{" "}
        <span className="uppercase tracking-wide">{user.role}</span>
      </p>

      <div className="glass-surface rounded-xl p-6">
        <h2 className="mb-2 text-xl font-semibold text-on-secondary">Your inquiries</h2>
        <p className="text-on-secondary/70">
          Messages you send through the contact form will appear here. (Coming soon.)
        </p>
      </div>
    </section>
  );
}
