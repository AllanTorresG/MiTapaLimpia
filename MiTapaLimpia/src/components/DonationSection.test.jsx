import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { NotificationProvider } from "../context/NotificationContext.jsx";
import DonationSection from "./DonationSection.jsx";

const render = () =>
  renderToStaticMarkup(
    <NotificationProvider>
      <DonationSection />
    </NotificationProvider>,
  );

describe("DonationSection", () => {
  it("shows the donation question as a heading", () => {
    expect(render()).toContain(
      "¿Te gustaría donar para mantener este servicio activo?",
    );
  });

  it("shows the grouped CLABE and the copy button", () => {
    const html = render();

    expect(html).toContain("012 133 02995066263 8");
    expect(html).toContain("Copiar CLABE");
  });
});