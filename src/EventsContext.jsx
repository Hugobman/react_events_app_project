import { createContext, useContext, useEffect, useState } from "react";
import { toaster } from "./components/ui/toaster";
const EventsContext = createContext();

export const EventsProvider = ({ children }) => {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [eRes, cRes] = await Promise.all([
        fetch(`${import.meta.env.VITE_API_BASE_URL}/events`),
        fetch(`${import.meta.env.VITE_API_BASE_URL}/categories`),
      ]);

      if (!eRes.ok || !cRes.ok) {
        throw new Error("Failed to fetch events/categories");
      }

      const [eData, cData] = await Promise.all([eRes.json(), cRes.json()]);

      setEvents(eData);
      setCategories(cData);
    } catch (err) {
      console.error(err);

      // optional toast for global load failure
      toaster.create({
        title: "Failed to load data",
        description: "Could not load events/categories from the server.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <EventsContext.Provider
      value={{
        events,
        categories,
        setEvents,
        setCategories,
        reload: loadData,
        loading,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
};

export const useEvents = () => useContext(EventsContext);
