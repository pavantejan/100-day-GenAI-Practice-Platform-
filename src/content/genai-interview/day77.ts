import type { DayContent } from "../types";

/**
 * GenAI Interview Day 77 — Review and phase exam.
 * Verified: see scripts/verify-content.mjs.
 */
export const gday77: DayContent = {
  day: 77,
  phase: 4,
  kind: "exam",
  title: "Review and phase exam",
  concept: "Timed, no AI help",
  minutes: 80,
  sections: [
    {
      heading: "Phase 4 recap: the four ideas that matter most",
      text: `Sixteen advanced days, four ideas that everything else hangs on:

1. Retrieval keeps getting smarter, and each step has a price. GraphRAG adds structure, agentic RAG adds repair loops, contextual retrieval and ColBERT add late interaction — every one of them trades latency, cost or complexity for accuracy, and the interview answer names the trade.
2. Serving is a design choice, not a default. vLLM and the KV cache, speculative decoding, MoE sparsity, prompt caching and batch inference are all ways of paying less per token or waiting less per token. Know which knob moves throughput and which moves latency.
3. The gateway is where policy lives. One door for every model call means one place for auth, rate limits, cost tracking, fallbacks and audit logs — and one place where a bad decision hurts every model at once.
4. Security and operations are part of the architecture answer. The OWASP LLM Top 10, data poisoning, multi-tenancy isolation, Kubernetes scaling and observability with traces are not side topics: they are what makes a system safe to run for real users.

If you can explain GraphRAG, the KV cache, the gateway and two OWASP risks in two sentences each, and write the safe-SQL checker and the cache-cost math from memory, you are ready for the exam.`,
      examples: [
        {
          title: "The phase in four lines",
          code: String.raw`print("smarter retrieval, cheaper serving, one gateway, secure operations")`,
          expectedOutput: "smarter retrieval, cheaper serving, one gateway, secure operations",
        },
      ],
    },
    {
      heading: "How the exam works",
      text: `This is a timed exam: 80 minutes, no AI help, no notes beyond what you can recall. The questions below sample the phase's main themes — advanced retrieval, serving and cost, the gateway, and security and operations — one question per theme.

A pass is 4 out of 5. If you score below 4, go back to the day that covers the question you missed, redo its challenge and bug hunt, and retake the exam. The buffer day exists for exactly this.

Close the AI tools, set a timer for 80 minutes, and answer from what you know. The exam measures what stuck, and what stuck is what you can use on the call.`,
      examples: [],
    },
  ],
  quiz: [
    {
      question: "GraphRAG, agentic RAG and ColBERT all improve retrieval. What must the interview answer also name?",
      options: [
        "The library versions used",
        "The trade: what each one costs in latency, money or complexity",
        "The exact embedding dimension",
        "The name of the vector database",
      ],
      answer: 1,
      explain: "Every retrieval upgrade has a price. An answer that only lists benefits is incomplete; interviewers probe the trade-off.",
    },
    {
      question: "Your KV cache is full and throughput collapses. What is the most likely cause?",
      options: [
        "The model is too small",
        "Long prompts evict each other's cached prefixes, so every request recomputes",
        "The GPU is too fast",
        "The batch size is too small to matter",
      ],
      answer: 1,
      explain: "The KV cache holds past key-value pairs per request. When it fills, prefixes evict and recompute, and throughput falls off a cliff.",
    },
    {
      question: "Why put every model call behind one LLM gateway?",
      options: [
        "It makes calls faster",
        "One place for auth, rate limits, cost tracking, fallbacks and audit logs",
        "It removes the need for retries",
        "It lets you skip evaluation",
      ],
      answer: 1,
      explain: "The gateway centralises policy. Every model call passes through the same auth, limits, logging and fallback logic.",
    },
    {
      question: "A training dataset contains subtly mislabelled examples inserted by an attacker. What is this?",
      options: [
        "A prompt injection",
        "Data poisoning",
        "Model theft",
        "Excessive agency",
      ],
      answer: 1,
      explain: "Data poisoning corrupts the training data itself, so the model learns the attacker's behaviour. It is OWASP LLM03 territory and it is caught at ingestion, not at inference.",
    },
    {
      question: "Two tenants share one deployment and one tenant's heavy workload slows the other. What is the missing piece?",
      options: [
        "A bigger model",
        "Tenant isolation: quotas, separate resources or noisy-neighbour controls",
        "More prompt caching",
        "A longer context window",
      ],
      answer: 1,
      explain: "Multi-tenancy needs isolation. Without quotas and resource separation, one tenant's load is every tenant's latency problem.",
    },
  ],
};
