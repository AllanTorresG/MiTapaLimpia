const API_URL = import.meta.env.VITE_API_URL;

const readErrorMessage = async (response) => {
  let result;

  try {
    result = await response.json();
  } catch {
    result = null;
  }

  if (!result || typeof result !== "object") {
    return null;
  }

  const message = result.message ?? result.error;

  if (typeof message === "string") {
    return message;
  }

  if (Array.isArray(message) && message.length > 0) {
    return String(message[0]);
  }

  for (const value of Object.values(result)) {
    if (Array.isArray(value) && value.length > 0) {
      return String(value[0]);
    }
    if (typeof value === "string") {
      return value;
    }
  }

  return null;
};

export const submitFeedback = async (data) => {
  const response = await fetch(`${API_URL}feedback/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(
      (await readErrorMessage(response)) ||
        "No se pudo enviar el reporte. Intenta nuevamente.",
    );
  }

  return response.json();
};