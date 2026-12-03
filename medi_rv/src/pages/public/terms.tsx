import { Link } from "react-router-dom";

const TermsPage = () => (
  <main className="mt-20 min-h-[60vh] bg-[#F4F7F9] px-5 py-12 text-[#16383E] md:px-10">
    <article className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow-sm md:p-10">
      <p className="font-semibold uppercase tracking-wide text-[#0B6B78]">Informations</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Conditions générales d’utilisation</h1>
      <p className="mt-4 leading-7 text-gray-600">Cette page résume les parcours visibles dans MediRV. Elle constitue un contenu provisoire et ne doit pas être considérée comme un document contractuel final.</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Utilisation du service</h2>
        <p className="leading-7 text-gray-600">MediRV permet de rechercher des médecins, de consulter les informations publiées sur leurs profils et, pour un patient connecté, d’envoyer une demande de rendez-vous sur un créneau proposé.</p>
      </section>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-semibold">Comptes et informations fournies</h2>
        <p className="leading-7 text-gray-600">Les utilisateurs doivent fournir les informations demandées par le parcours qu’ils utilisent et garder confidentiels leurs identifiants. Les médecins accèdent aux fonctions professionnelles après le processus de candidature et d’approbation prévu par la plateforme.</p>
      </section>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-semibold">Rendez-vous</h2>
        <p className="leading-7 text-gray-600">Une demande et son évolution sont consultables dans l’espace utilisateur selon leur statut. Les modalités d’annulation, les responsabilités des parties, les éventuels frais et les conditions de disponibilité doivent être précisées par le responsable du service avant publication définitive.</p>
      </section>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-semibold">Éléments à faire valider</h2>
        <p className="leading-7 text-gray-600">L’identité de l’éditeur, les coordonnées officielles, les règles applicables, les responsabilités, la résolution des litiges et la date d’entrée en vigueur ne sont pas établies par le code du projet. Elles nécessitent une validation dédiée.</p>
      </section>
      <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">Contenu provisoire à faire examiner par le responsable de MediRV avant publication comme conditions définitives.</p>
      <Link to="/" className="mt-8 inline-flex font-semibold text-[#0B6B78] hover:underline">Retour à l’accueil</Link>
    </article>
  </main>
);

export default TermsPage;
