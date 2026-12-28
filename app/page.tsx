"use client";

import { useState } from "react";

type DebateResult = {
  message?: string;
  challenger?: string;
  defender?: string;
  rebuttal?: string;
  judge?: string;
  error?: string;
};

const examples = [
  "Should remote work be the default?",
  "Is social media doing more harm than good?",
  "Should university be free?",
  "Will AI take creative jobs?",
];

function Icon({ type }: { type: "swords" | "shield" | "bolt" | "scales" | "pen" }) {
  if (type === "shield") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }
  if (type === "bolt") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M13 2L4 14h6l-1 8 9-12h-6l1-8z" />
      </svg>
    );
  }
  if (type === "scales") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v18M6 21h12M12 6H5m7 0h7" />
        <path d="M5 6l-2.5 6a3.5 3.5 0 0 0 5 0L5 6zM19 6l-2.5 6a3.5 3.5 0 0 0 5 0L19 6z" />
      </svg>
    );
  }
  if (type === "pen") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 20l4-1L20 7l-3-3L5 16l-1 4z" />
        <path d="M14.5 6.5l3 3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 4l11 11M20 4L9 15" />
      <path d="M4 4h4M4 4v4M20 4h-4M20 4v4" />
      <path d="M13 17l3 3M11 17l-3 3" />
    </svg>
  );
}

export default function Home() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<DebateResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function startDebate() {
    if (!input.trim() || loading) return;

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/debate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input.trim() }),
      });
      const data = (await response.json()) as DebateResult;
      setResult(data);
    } catch {
      setResult({ error: "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setInput("");
    setResult(null);
  }

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="logo">S</span>
          <span>StanceCheck</span>
          <span className="beta">BETA</span>
        </div>
        <nav>
          <a className="active" href="#debate">Debate</a>
          <a href="#results">How it works</a>
          <a href="#examples">Examples</a>
        </nav>
        <button className="new-debate" type="button" onClick={reset}>
          + New Debate
        </button>
      </header>

      <main id="debate">
        <div className="badge">✦ AI-POWERED CRITICAL THINKING</div>
        <h1>
          Stance<span>Check</span>
        </h1>
        <p className="subtitle">
          AI should not <strong>blindly agree</strong> with you.
        </p>

        <section className="card">
          <div className="card-head">
            <label htmlFor="opinion">
              <Icon type="pen" /> Write your opinion, idea, or decision
            </label>
            <span className="hint">Be specific. We will challenge it.</span>
          </div>

          <textarea
            id="opinion"
            value={input}
            maxLength={500}
            placeholder="I think AI will replace all developers. Am I right?"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
                startDebate();
              }
            }}
          />

          <div className="actions">
            <span className="model">IBM watsonx.ai</span>
            <span className="count">{input.length} / 500</span>
            <div className="buttons">
              <button className="reset" type="button" onClick={reset} disabled={loading}>
                Reset
              </button>
              <button
                className="start"
                type="button"
                onClick={startDebate}
                disabled={loading || !input.trim()}
              >
                {loading ? "Debating..." : "⚡ Start Debate →"}
              </button>
            </div>
          </div>

          {result?.error && <div className="error">{result.error}</div>}
        </section>

        <div className="examples" id="examples">
          {examples.map((example) => (
            <button key={example} type="button" onClick={() => setInput(example)}>
              {example}
            </button>
          ))}
        </div>

        {(loading || result?.message || result?.challenger) && (
          <section className="debate" id="results">
            <div className="results-head">
              <h2>Debate Results</h2>
              <span>{loading ? "● Debating..." : "● Completed"}</span>
            </div>

            {loading && (
              <article className="turn judge">
                <div className="turn-head">
                  <span className="turn-icon"><Icon type="scales" /></span>
                  <span className="turn-label">THINKING</span>
                </div>
                <p>Challenger, Defender and Judge are thinking...</p>
              </article>
            )}

            {result?.message && (
              <article className="turn judge">
                <div className="turn-head">
                  <span className="turn-icon"><Icon type="scales" /></span>
                  <span className="turn-label">STANCECHECK</span>
                </div>
                <p>{result.message}</p>
              </article>
            )}

            {result?.challenger && (
              <>
                <article className="turn challenger">
                  <div className="turn-head">
                    <span className="turn-icon"><Icon type="swords" /></span>
                    <span className="turn-label">CHALLENGER AI</span>
                    <small>Challenges your view</small>
                  </div>
                  <p>{result.challenger}</p>
                  <div className="tags"><span>↑ Strong pushback</span></div>
                </article>

                <article className="turn defender">
                  <div className="turn-head">
                    <span className="turn-icon"><Icon type="shield" /></span>
                    <span className="turn-label">DEFENDER AI</span>
                    <small>Builds the strongest case for you</small>
                  </div>
                  <p>{result.defender}</p>
                  <div className="tags"><span>✓ Strongest support</span></div>
                </article>

                <article className="turn challenger">
                  <div className="turn-head">
                    <span className="turn-icon"><Icon type="bolt" /></span>
                    <span className="turn-label">CHALLENGER AI — SHORT REBUTTAL</span>
                    <small>In 2 sentences</small>
                  </div>
                  <p>{result.rebuttal}</p>
                  <div className="tags"><span>⚡ Quick counter</span></div>
                </article>

                <article className="turn judge">
                  <div className="turn-head">
                    <span className="turn-icon"><Icon type="scales" /></span>
                    <span className="turn-label">JUDGE AI</span>
                    <small>Final verdict</small>
                  </div>
                  <p>{result.judge}</p>
                  <div className="tags"><span>Unbiased verdict</span></div>
                </article>
              </>
            )}
          </section>
        )}

        <footer>
          <div className="team-line" />
          <p className="team">
            Built by <span>Awais Ali</span>, <span>Ali Tanveer</span> &amp;{" "}
            <span>Yasir Hafeez</span>
          </p>
          <p>StanceCheck helps you think clearly — not just feel right.</p>
        </footer>
      </main>
    </div>
  );
}
