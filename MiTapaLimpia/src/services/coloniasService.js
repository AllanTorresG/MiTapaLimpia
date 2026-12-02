const COLONIAS_API_URL =
  "https://desktop-6k514m0.taild1e3b6.ts.net:8444/api/neighbourhoods";

export const getColonias = async () => {
  const response = await fetch(COLONIAS_API_URL);
  if (!response.ok) {
    throw new Error("Failed to fetch colonias");
  }
  return response.json();
};
