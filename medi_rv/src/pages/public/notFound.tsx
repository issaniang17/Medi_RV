import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <main className="flex min-h-screen flex-col items-center justify-center bg-[#F4F7F9] px-6 py-16 text-center text-[#16383E]">
    <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#0B6B78]">Erreur 404</p>
    <h1 className="mt-3 text-4xl font-bold md:text-5xl">Cette page est introuvable</h1>
    <p className="mt-4 max-w-xl text-gray-600">
      L’adresse demandée ne correspond à aucune page MediRV. Vérifiez le lien ou retournez à l’accueil.
    </p>
    <Link to="/" className="mt-8 rounded-lg bg-[#0B6B78] px-5 py-3 font-semibold text-white hover:bg-[#07545e]">
      Retour à l’accueil
    </Link>
  </main>
);

export default NotFoundPage;
