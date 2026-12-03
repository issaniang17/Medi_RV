import ChangePassword from "../../components/forms/changePassword";

export default function ChangePasswordPage() {
  return (
    <main className="mx-auto mt-20 min-h-[70vh] w-full max-w-2xl px-5 py-10 text-[#0D2E35]">
      <h1 className="mb-2 text-2xl font-bold">Sécurité du compte</h1>
      <p className="mb-6 text-gray-600">Choisissez un nouveau mot de passe pour votre compte MediRDV.</p>
      <ChangePassword />
    </main>
  );
}
