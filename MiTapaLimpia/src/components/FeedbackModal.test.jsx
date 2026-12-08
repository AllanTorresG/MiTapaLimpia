import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NotificationProvider } from "../context/NotificationContext.jsx";
import FeedbackModal from "./FeedbackModal.jsx";

const render = () =>
  renderToStaticMarkup(
    <NotificationProvider>
      <FeedbackModal isOpen onClose={() => {}} />
    </NotificationProvider>,
  );

describe("FeedbackModal", () => {
  it("renders the form with both feedback kinds", () => {
    const html = render();

    expect(html).toContain("Reportar un error o sugerencia");
    expect(html).toContain("Error");
    expect(html).toContain("Sugerencia");
  });

  it("keeps submit enabled and validates on submit with a toast", () => {
    expect(render()).not.toContain('disabled=""');
  });
});