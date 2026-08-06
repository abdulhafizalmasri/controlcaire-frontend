import { useState, useEffect } from "react";
import axios from "axios";

export default function MedicationSearch({ onSelect }) {

  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {

    if (query.length < 2) {
      setResults([]);
      return;
    }

    const fetchMeds = async () => {
      try {

        const res = await axios.get(
          `https://api.controlcaire.site/api/v1/medications/search?q=${query}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        

        setResults(res.data.data || []);

      } catch (err) {
        console.error(err);
      }
    };

    fetchMeds();

  }, [query]);

  return (
    <div className="relative">

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type medication name..."
        className="w-full border rounded px-3 py-2"
      />

      {results.length > 0 && (
        <div className="absolute bg-white border w-full mt-1 rounded shadow z-10">

          {results.map((med) => (
            <div
              key={med.med_id}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
               
                setQuery(med.display_name);
                setResults([]);
                onSelect(med); // ✅ FIXED
              }}
            >
              {med.display_name}
            </div>
          ))}

        </div>
      )}

    </div>
  );
}