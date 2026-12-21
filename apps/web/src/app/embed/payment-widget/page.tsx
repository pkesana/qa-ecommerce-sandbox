"use client";

import { FormEvent, useState } from "react";

export default function PaymentWidgetPage() {
  const [cardNumber, setCardNumber] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const digits = cardNumber.replace(/\D/g, "");
    if (digits.length < 4) {
      setError("Enter at least 4 card digits.");
      return;
    }

    const last4 = digits.slice(-4);
    setStatus(`Card ending in ${last4} accepted.`);
    if (typeof window !== "undefined" && window.parent !== window) {
      window.parent.postMessage(
        { type: "qa-payment-submitted", last4 },
        "*"
      );
    }
  }

  return (
    <main className="embed-body">
      <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.5rem" }}>
        Secure Card Payment Widget
      </h2>
      <p className="muted mb-2" style={{ fontSize: "0.84rem" }}>
        Enter any dummy card number to simulate tokenized payment inside an
        iframe.
      </p>

      {error && (
        <div className="alert alert-error" data-testid="payment-widget-error">
          {error}
        </div>
      )}

      {status && (
        <div className="alert alert-success" data-testid="payment-widget-status">
          {status}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="card-number" className="label">
            Card Number
          </label>
          <input
            id="card-number"
            type="text"
            inputMode="numeric"
            className="input"
            placeholder="4242 4242 4242 4242"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
            required
            data-testid="payment-widget-card-input"
          />
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          data-testid="payment-widget-submit-button"
        >
          Submit Card
        </button>
      </form>
    </main>
  );
}
