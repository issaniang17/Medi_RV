import ResetPassword from "../../components/forms/resetPassword";

export default function SetNewPasswordPage() {
  return (
    <main className="mx-auto mt-20 min-h-[70vh] w-full max-w-2xl px-5 py-10 text-[#0D2E35]">
      <h1 className="mb-2 text-2xl font-bold">Réinitialiser le mot de passe</h1>
      <p className="mb-6 text-gray-600">Le lien reçu par email ne peut être utilisé qu’une fois et expire après 30 minutes.</p>
      <ResetPassword />
    </main>
  );
}
