import { MapPin, Search, Stethoscope } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

const SearchDoctor = () => {
  const [doctorSpeciality, setDoctorSpeciality] = useState("");
  const [ville, setVille] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (doctorSpeciality.trim()) params.set("specialty", doctorSpeciality.trim());
    if (ville.trim()) params.set("city", ville.trim());
    navigate(`/doctors${params.size ? `?${params.toString()}` : ""}`);
  };

  return (
    <form
      className="mt-8 flex flex-col justify-center gap-3 rounded-lg bg-white px-3 py-4 font-light md:flex-row md:justify-between md:rounded-2xl"
      onSubmit={handleSubmit}
    >
      <div className="flex w-full flex-col gap-2 md:w-[75%] md:flex-row md:justify-between md:divide-x md:space-x-3 md:divide-[#4a8e9863]">
        <label className="flex items-center gap-2 md:w-1/2">
          <Stethoscope color="#0B6370" />
          <input
            type="text"
            placeholder="Spécialité du médecin"
            aria-label="Spécialité du médecin"
            value={doctorSpeciality}
            maxLength={100}
            className="w-[90%] text-black outline-0"
            onChange={(event) => setDoctorSpeciality(event.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 md:w-1/2">
          <MapPin color="#0B6370" />
          <input
            type="text"
            placeholder="Ville"
            aria-label="Ville"
            value={ville}
            maxLength={100}
            className="w-[90%] text-black outline-0"
            onChange={(event) => setVille(event.target.value)}
          />
        </label>
      </div>
      <button className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#044d5a] p-2 hover:bg-[#0B6370] md:w-1/4" type="submit">
        <Search /> Rechercher
      </button>
    </form>
  );
};

export default SearchDoctor;
