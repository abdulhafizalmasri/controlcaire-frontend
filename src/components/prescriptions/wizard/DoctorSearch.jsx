import { useState, useEffect } from "react";
import axios from "axios";

export default function DoctorSearch({ value, onSelect }) {

  const [query, setQuery] = useState(value || "");
  const [results, setResults] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {

    if (query.length < 2) {
      setResults([]);
      return;
    }

    const fetchDoctors = async () => {
      try {

        const res = await axios.get(
          `https://api.controlcaire.site/api/v1/doctor/search?q=${query}`,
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

    fetchDoctors();

  }, [query]);

  return (
    <div className="relative">

      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Type doctor name..."
        className="w-full border rounded px-3 py-2"
      />

      {results.length > 0 && (
        <div className="absolute bg-white border w-full mt-1 rounded shadow z-10">

          {results.map((doc) => (
            <div
              key={doc.doctor_name_pk}
              className="px-3 py-2 hover:bg-gray-100 cursor-pointer"
              onClick={() => {
                setQuery(doc.doctor_name_pk);
                setResults([]);
                onSelect(doc.doctor_name_pk);
              }}
            >
              {doc.doctor_name_pk}
            </div>
          ))}

        </div>
      )}

    </div>
  );
}