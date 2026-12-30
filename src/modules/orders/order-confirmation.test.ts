import { describe, expect, it } from "vitest";
import type { Order } from "./order";
import { orderConfirmation } from "./order-confirmation";

const order: Order = {
  id: "9e30a7d0-1111-2222-3333-444455556666",
  status: "paid",
  createdAt: "2026-11-28T18:33:00.000Z",
  email: "kunde@example.com",
  shippingAddress: { name: "Tom <script>", street: "Dieterichsstraße 38", postalCode: "30159", city: "Hannover", country: "DE" },
  lines: [{ offerId: "o1", productId: "p1", productName: "Fabled Display", description: "Deutsch", unitPriceCents: 2500, quantity: 2 }],
  subtotalCents: 5000,
  shippingCents: 769,
  totalCents: 5769,
};

describe("orderConfirmation", () => {
  const mail = orderConfirmation(order, "https://shop.example");

  it("names the order number and shows what was ordered", () => {
    expect(mail.subject).toBe("Deine Bestellung bei GubbyCardz (Nr. 9E30A7D0)");
    expect(mail.text).toContain("Deine Bestellnummer: 9E30A7D0");
    expect(mail.text).toContain("- 2× Fabled Display (Deutsch): 50,00");
  });

  it("shows the totals from the order snapshot, shipping and the small-business note", () => {
    expect(mail.text).toContain("Zwischensumme: 50,00");
    expect(mail.text).toContain("Versand nach Deutschland (versichert): 7,69");
    expect(mail.text).toContain("Gesamtsumme: 57,69");
    expect(mail.text).toContain("§ 19 UStG");
  });

  it("links the withdrawal notice and the terms", () => {
    expect(mail.text).toContain("Widerrufsbelehrung: https://shop.example/widerruf");
    expect(mail.html).toContain('href="https://shop.example/agb"');
  });

  it("escapes customer input in the HTML version", () => {
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("Tom &lt;script&gt;");
  });
});
