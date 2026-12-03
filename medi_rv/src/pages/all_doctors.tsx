import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import DoctorCard from "../components/doctorCard";
import { ApiError, toApiError } from "../services/api";
import { doctorService } from "../services/doctor.service";
import type { PublicDoctorList } from "../types/doctor";

const PAGE_SIZE = 12;

const AllDoctors = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchKey = searchParams.toString();
  const search = searchParams.get("search") ?? "";
  const specialty = searchParams.get("specialty") ?? "";
  const city = searchParams.get("city") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [loadState, setLoadState] = useState<
    | { key: string; status: "loaded"; results: PublicDoctorList }
    | { key: string; status: "error"; error: ApiError }
    | null
  >(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isCurrent = true;

    void doctorService
      .getPublicDoctors({
        search: search || undefined,
        specialty: specialty || undefined,
        city: city || undefined,
        page,
        limit: PAGE_SIZE,
      })
      .then((response) => {
        if (isCurrent) setLoadState({ key: searchKey, status: "loaded", results: response });
      })
      .catch((cause: unknown) => {
        if (isCurrent) setLoadState({ key: searchKey, status: "error", error: toApiError(cause) });
      });

    return () => {
      isCurrent = false;
    };
  }, [searchKey, search, specialty, city, page, retryCount]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const nextParams = new URLSearchParams();
    const nextSearch = String(formData.get("search") ?? "").trim();
    const nextSpecialty = String(formData.get("specialty") ?? "").trim();
    const nextCity = String(formData.get("city") ?? "").trim();
    if (nextSearch) nextParams.set("search", nextSearch);
    if (nextSpecialty) nextParams.set("specialty", nextSpecialty);
    if (nextCity) nextParams.set("city", nextCity);
    setSearchParams(nextParams);
  };

  const goToPage = (nextPage: number) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextPage <= 1) nextParams.delete("page");
    else nextParams.set("page", String(nextPage));
    setSearchParams(nextParams);
  };

  return (
    <main className="mt-20 px-6 py-8 text-black md:px-10">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">Trouver un médecin</h1>
        <p className="mt-2 text-gray-600">Recherchez par nom, spécialité ou ville.</p>
      </header>

      <form key={searchKey} onSubmit={handleSearch} className="mb-8 grid gap-3 rounded-xl bg-white p-4 shadow-sm md:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm">
          Nom
          <input name="search" className="rounded-lg border border-gray-300 px-3 py-2" maxLength={100} defaultValue={search} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Spécialité
          <input name="specialty" className="rounded-lg border border-gray-300 px-3 py-2" maxLength={100} defaultValue={specialty} />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Ville
          <input name="city" className="rounded-lg border border-gray-300 px-3 py-2" maxLength={100} defaultValue={city} />
        </label>
        <button className="self-end rounded-lg bg-[#0B6B78] px-4 py-2 font-semibold text-white hover:bg-[#07545e]" type="submit">
          Rechercher
        </button>
      </form>

      {loadState?.key === searchKey && loadState.status === "error" && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          <p>{loadState.error.status === 404 ? "Aucun médecin trouvé." : "Impossible de charger les médecins. Vérifiez votre connexion puis réessayez."}</p>
          <button className="mt-3 underline" type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Réessayer
          </button>
        </div>
      )}

      {(!loadState || loadState.key !== searchKey) && (
        <p className="py-10 text-center text-gray-600" role="status" aria-live="polite">Chargement des médecins…</p>
      )}

      {loadState?.key === searchKey && loadState.status === "loaded" && loadState.results.data.length === 0 && (
        <p className="rounded-xl bg-white p-8 text-center text-gray-600" role="status">Aucun médecin ne correspond à votre recherche.</p>
      )}

      {loadState?.key === searchKey && loadState.status === "loaded" && loadState.results.data.length > 0 && (
        <>
          <p className="mb-3 text-sm text-gray-600" aria-live="polite">{loadState.results.total} médecin{loadState.results.total > 1 ? "s" : ""} trouvé{loadState.results.total > 1 ? "s" : ""}</p>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {loadState.results.data.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} />)}
          </div>
          {loadState.results.totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-4" aria-label="Pagination des médecins">
              <button className="rounded border px-4 py-2 disabled:opacity-40" type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)}>Précédent</button>
              <span>Page {loadState.results.page} sur {loadState.results.totalPages}</span>
              <button className="rounded border px-4 py-2 disabled:opacity-40" type="button" disabled={page >= loadState.results.totalPages} onClick={() => goToPage(page + 1)}>Suivant</button>
            </nav>
          )}
        </>
      )}
    </main>
  );
};

export default AllDoctors;
