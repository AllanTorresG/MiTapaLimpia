const COLONIAS_API_URL = import.meta.env.VITE_API_URL;
export const getColonias = async () => {
  const response = await fetch(`${COLONIAS_API_URL}neighbourhoods`);
  if (!response.ok) {
    throw new Error("Failed to fetch colonias");
  }
  return response.json();
};
