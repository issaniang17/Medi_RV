import { Link } from "react-router-dom";

const items = [
  {
    question: "Comment trouver un médecin ?",
    answer: "Ouvrez le répertoire, puis recherchez par nom, spécialité ou ville. Les résultats dépendent des profils actuellement publiés sur MediRV.",
  },
  {
    question: "Comment demander un rendez-vous ?",
    answer: "Depuis la fiche d’un médecin, un patient connecté peut choisir un service et un créneau proposé, puis envoyer sa demande. La disponibilité doit être confirmée par le statut affiché dans son espace.",
  },
  {
    question: "Dois-je créer un compte pour réserver ?",
    answer: "Oui. La réservation est proposée dans l’espace patient ; vous pouvez créer un compte ou vous connecter avant de poursuivre.",
  },
  {
    question: "Comment devenir médecin sur MediRV ?",
    answer: "Utilisez le formulaire « Rejoindre MediRV ». Une candidature médecin doit être examinée avant l’accès aux fonctions réservées aux médecins.",
  },
  {
    question: "Comment modifier mon mot de passe ?",
    answer: "Une fois connecté, ouvrez la rubrique Mot de passe de votre espace. Le lien « Mot de passe oublié » permet également de demander un lien de réinitialisation si le service d’envoi est configuré.",
  },
];

const FaqPage = () => (
  <main className="mt-20 min-h-[60vh] bg-[#F4F7F9] px-5 py-12 text-[#16383E] md:px-10">
    <div className="mx-auto max-w-4xl">
      <p className="font-semibold uppercase tracking-wide text-[#0B6B78]">Aide</p>
      <h1 className="mt-2 text-3xl font-bold md:text-4xl">Questions fréquentes</h1>
      <p className="mt-3 max-w-2xl text-gray-600">Quelques repères pour utiliser MediRV. Les informations de disponibilité et de rendez-vous affichées dans votre compte font foi pour votre demande.</p>
      <div className="mt-8 space-y-4">
        {items.map((item) => (
          <section key={item.question} className="rounded-xl bg-white p-5 shadow-sm md:p-6">
            <h2 className="text-lg font-semibold">{item.question}</h2>
            <p className="mt-2 leading-7 text-gray-600">{item.answer}</p>
          </section>
        ))}
      </div>
      <Link to="/" className="mt-8 inline-flex font-semibold text-[#0B6B78] hover:underline">Retour à l’accueil</Link>
    </div>
  </main>
);

export default FaqPage;
