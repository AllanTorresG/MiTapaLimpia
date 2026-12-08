const ROUTES_API_URL = import.meta.env.VITE_API_URL;

export const getRoutesSummary = async () => {
  const response = await fetch(`${ROUTES_API_URL}truck-sightings/summary/`);
  if (!response.ok) {
    throw new Error("Failed to fetch routes summary");
  }
  return response.json();
};