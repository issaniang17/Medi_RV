import { Link } from "react-router-dom";

const PrivacyPage = () => (
  <main className="mt-20 min-h-[60vh] bg-[#F4F7F9] px-5 py-12 text-[#16383E] md:px-10">
    <article className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow-sm md:p-10">
      <p className="font-semibold uppercase tracking-wide text-[#0B6B78]">Informations</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Politique de confidentialité</h1>
      <p className="mt-4 leading-7 text-gray-600">Cette page présente les grandes catégories d’informations que les parcours MediRV peuvent demander. Elle ne remplace pas une politique juridique complète.</p>

      <section className="mt-8 space-y-3">
        <h2 className="text-xl font-semibold">Informations saisies dans l’application</h2>
        <p className="leading-7 text-gray-600">Selon le parcours utilisé, un compte peut comporter des informations d’identité et de contact. Une candidature médecin peut demander des informations professionnelles. Une demande de rendez-vous peut contenir le service choisi, la date, l’heure et un motif saisi par le patient.</p>
      </section>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-semibold">Utilisation dans les parcours</h2>
        <p className="leading-7 text-gray-600">Ces informations sont utilisées par les fonctions nécessaires au compte, à la recherche, aux demandes de rendez-vous et à leur gestion dans les espaces correspondants. Les pages publiques du répertoire affichent les informations de profil rendues publiques par le service.</p>
      </section>
      <section className="mt-6 space-y-3">
        <h2 className="text-xl font-semibold">Points à préciser avant publication définitive</h2>
        <p className="leading-7 text-gray-600">Le responsable du service doit confirmer les coordonnées de contact, les durées de conservation, les destinataires et prestataires techniques, les modalités d’exercice des droits, ainsi que les éventuels transferts ou traitements par des tiers. Ces éléments ne sont pas suffisamment documentés dans le dépôt pour être affirmés ici.</p>
      </section>
      <p className="mt-6 rounded-lg bg-amber-50 p-4 text-sm leading-6 text-amber-900">Document d’information à faire vérifier et compléter par le responsable de MediRV avant toute publication comme politique définitive.</p>
      <Link to="/" className="mt-8 inline-flex font-semibold text-[#0B6B78] hover:underline">Retour à l’accueil</Link>
    </article>
  </main>
);

export default PrivacyPage;
