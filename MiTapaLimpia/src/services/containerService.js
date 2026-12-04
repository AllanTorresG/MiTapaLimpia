const API_URL = import.meta.env.VITE_API_URL;
const SIGHTINGS_API_URL = import.meta.env.VITE_SIGHTINGS_API_URL;

console.log("Variables Vite:", import.meta.env);
console.log("API_URL:", API_URL);
console.log("SIGHTINGS_API_URL:", SIGHTINGS_API_URL);

export const getTrashContainers = async () => {
  const response = await fetch(`${API_URL}trash-deposits`);

  if (!response.ok) {
    throw new Error("Failed to fetch products");
  }

  return response.json();
};

export const getNearbyContainers = async (location) => {
  const response = await fetch(
    `${API_URL}containers/nearby/?latitude=${location.latitude}&longitude=${location.longitude}`,
  );

  if (!response.ok) {
    throw new Error("Fail to fetch nearby containers");
  }

  return response;
};

export const createTrashContainer = async (data) => {
  const response = await fetch(`${API_URL}trash-deposits`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Failed to create trash container");
  }

  return response.json();
};

export const reportContainerDamage = async (data) => {
  const response = await fetch(`${API_URL}report-damage/`, {
    method: "POST",
    headers: {
      "content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message);
  }

  return result;
};

export const reportContainerView = async (data) => {
  const response = await fetch(`${API_URL}report-container/`, {
    method: "POST",
    headers: {
      "content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message);
  }

  return result;
};

export const verifyContainer = async (data) => {
  const response = await fetch(`${API_URL}verify-container/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message);
  }

  return result;
};

export const reportTruckSighting = async (data) => {
  const response = await fetch(SIGHTINGS_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message);
  }

  return response.json();
};
