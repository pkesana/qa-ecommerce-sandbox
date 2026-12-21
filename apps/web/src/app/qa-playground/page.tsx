"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function QaPlaygroundPage() {
  const [dialogResult, setDialogResult] = useState<string>("None yet");
  const [iframeMessage, setIframeMessage] = useState<string>("No payment submitted yet");

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.data && event.data.type === "qa-payment-submitted") {
        setIframeMessage(
          `Payment widget submitted card ending in ${event.data.last4}`
        );
      }
    }
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  function triggerAlert() {
    window.alert("Hello from QA Playground alert!");
    setDialogResult("Alert acknowledged");
  }

  function triggerConfirm() {
    const confirmed = window.confirm("Do you confirm this QA action?");
    setDialogResult(confirmed ? "Confirm accepted" : "Confirm dismissed");
  }

  function triggerPrompt() {
    const value = window.prompt("Enter your QA test token:", "qa-token-01");
    setDialogResult(
      value === null ? "Prompt cancelled" : `Prompt value: ${value}`
    );
  }

  return (
    <main className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">QA Playground</h1>
          <p className="page-subtitle">
            Native browser dialogs, embedded iframe payment widget, new-tab
            invoice preview, and HTTP Basic Auth protected admin route.
          </p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>
            Native Browser Dialogs
          </h2>
          <p className="muted mt-1 mb-2" style={{ fontSize: "0.9rem" }}>
            Trigger native <code>window.alert()</code>,{" "}
            <code>window.confirm()</code>, and <code>window.prompt()</code>.
          </p>

          <div className="row mb-2">
            <button
              type="button"
              className="btn"
              onClick={triggerAlert}
              data-testid="playground-alert-button"
            >
              Trigger Alert
            </button>
            <button
              type="button"
              className="btn"
              onClick={triggerConfirm}
              data-testid="playground-confirm-button"
            >
              Trigger Confirm
            </button>
            <button
              type="button"
              className="btn"
              onClick={triggerPrompt}
              data-testid="playground-prompt-button"
            >
              Trigger Prompt
            </button>
          </div>

          <div className="alert alert-info" style={{ marginBottom: 0 }}>
            Last dialog result:{" "}
            <strong data-testid="playground-dialog-result">
              {dialogResult}
            </strong>
          </div>
        </section>

        <section className="card">
          <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>
            Tabs & Protected Routes
          </h2>
          <p className="muted mt-1 mb-2" style={{ fontSize: "0.9rem" }}>
            Test multi-tab navigation and HTTP Basic Auth challenge handling.
          </p>

          <div className="stack-sm">
            <div>
              <a
                href="/invoice/preview"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
                data-testid="playground-invoice-newtab-link"
              >
                Open Invoice Preview (New Tab) ↗
              </a>
            </div>
            <div className="mt-1">
              <Link
                href="/protected-admin"
                className="btn"
                data-testid="playground-protected-admin-link"
              >
                Open Protected Admin (/protected-admin)
              </Link>
              <p className="muted mt-1" style={{ fontSize: "0.82rem" }}>
                Basic Auth credentials: <code>admin</code> /{" "}
                <code>secret123</code>
              </p>
            </div>
          </div>
        </section>
      </div>

      <section className="card mt-2">
        <div className="row-between mb-2">
          <div>
            <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>
              Embedded Payment Widget (iframe)
            </h2>
            <p className="muted" style={{ fontSize: "0.88rem" }}>
              Source: <code>/embed/payment-widget</code>
            </p>
          </div>
          <span
            className="badge badge-neutral"
            data-testid="playground-iframe-status"
          >
            {iframeMessage}
          </span>
        </div>

        <iframe
          src="/embed/payment-widget"
          title="Embedded Payment Widget"
          data-testid="playground-payment-iframe"
          style={{
            width: "100%",
            height: 230,
            border: "1px solid var(--border)",
            borderRadius: 8,
            background: "#fff",
          }}
        />
      </section>
    </main>
  );
}
