import type { DayContent } from "../types";

/**
 * System Design Day 91 — Design a payment system.
 * Verified: see scripts/verify-content.mjs.
 */
export const sday91: DayContent = {
  day: 91,
  phase: 5,
  kind: "content",
  title: "Design a payment system",
  concept: "Idempotency, ledger, double-entry",
  minutes: 80,
  sections: [
    {
      heading: "Start with the numbers, not the boxes",
      text: `A payment system is a ledger with an API in front of it, and the ledger is the one component that must never be wrong. Money is the domain where eventually consistent is a euphemism for lost — every transfer must debit one account and credit another, in the same atomic step, or the money is created or destroyed.

State the numbers first: payments a day, peak payments a second, and the reconciliation deadline. A million payments a day is about 12 a second on average, but a sale event spikes it a hundredfold — and the ledger must stay correct at the spike, not just at the average.

The design sentence to lead with: double-entry, idempotency keys, and reconciliation. Everything else is plumbing around those three.`,
      examples: [
        {
          title: "Payments and ledger entries per day",
          code: String.raw`payments_per_day = 1_000_000
entries_per_payment = 2
print("ledger entries per day:", payments_per_day * entries_per_payment)
print("payments per second:", round(payments_per_day / 86400, 1))`,
          expectedOutput: "ledger entries per day: 2000000\npayments per second: 11.6",
        },
        {
          title: "A sale spikes the average",
          code: String.raw`avg_per_second = 12
spike_factor = 100
print("peak payments per second:", avg_per_second * spike_factor)`,
          expectedOutput: "peak payments per second: 1200",
        },
      ],
    },
    {
      heading: "The API and the ledger",
      text: `The API is small: charge a payment, refund it, and read a balance. The charge call carries an idempotency key — a client-supplied unique string for the operation. If the client retries after a timeout, the server sees the key, recognises the duplicate, and returns the original result without moving money twice. Without the key, a retry is a second charge, and the customer is billed twice for one purchase.

The ledger is double-entry: every payment writes two entries, a debit from one account and a credit to another, in one transaction. The two entries always sum to zero, which is the invariant that makes the ledger auditable — at any moment, the sum of all entries is zero, and a balance is the sum of one account's entries. A transfer that writes only one side is not a payment; it is a bug that creates money.

Balances are derived, never stored as the truth. The stored number is a cached read model for speed; the ledger entries are the truth, and reconciliation replays them. When the two disagree, the ledger wins.`,
      examples: [
        {
          title: "Debits equal credits, always",
          code: String.raw`entries = [("alice", -100), ("bob", 100)]
print("sum of entries:", sum(amount for _, amount in entries))
print("ledger balanced:", sum(amount for _, amount in entries) == 0)`,
          expectedOutput: "sum of entries: 0\nledger balanced: True",
        },
        {
          title: "A balance is a sum over entries",
          code: String.raw`entries = [("alice", -100), ("alice", 50), ("alice", -20)]
balance = sum(amount for _, amount in entries)
print("alice balance:", balance)`,
          expectedOutput: "alice balance: -70",
        },
      ],
    },
    {
      heading: "Scale, failure, and trade-offs",
      text: `The failure catalogue is the design. A timeout after the charge: the client does not know whether it succeeded — the idempotency key answers that, which is why the key must be stored with the result before the response is sent. A duplicate charge: prevented by the key, detected by reconciliation if it ever slips through. A partial failure mid-transfer: impossible by construction, because the two entries commit atomically or not at all.

Reconciliation runs continuously, not monthly: the ledger is compared against the payment provider's records, and any mismatch opens a case. A mismatch that is found in minutes is a support ticket; a mismatch found in a quarter is a fraud investigation.

The trade-off to name: strong consistency for the ledger, eventual consistency for everything else. Balances, notifications, analytics can lag; the money movement cannot. The ledger is the one service that gets a real database transaction, and it is worth the cost.

> Why it matters in production: a payment system is judged by the money it never loses. Double-entry, idempotency keys, and reconciliation are not features — they are the reason the system is allowed to exist.`,
      examples: [
        {
          title: "Reconciliation catches a missing entry",
          code: String.raw`ledger_total = 0
provider_total = 50
print("mismatch:", ledger_total != provider_total)
print("amount to investigate:", provider_total - ledger_total)`,
          expectedOutput: "mismatch: True\namount to investigate: 50",
        },
      ],
    },
  ],
  challenge: {
    title: "A double-entry ledger with idempotency",
    prompt: `Implement \`Ledger\`: \`post(key, debit, credit, amount)\` moves \`amount\` from \`debit\` to \`credit\`. It returns a transaction id like "tx-1", counting up from 1. Posting with the same idempotency \`key\` again returns the original transaction id and changes nothing. \`amount\` must be positive — otherwise raise ValueError. \`balance(account)\` returns the account balance.`,
    starter: String.raw`class Ledger:
    """Double-entry ledger with idempotency keys.
    post(key, debit, credit, amount): moves money, returns
    a tx id. A repeated key returns the original tx id and
    moves nothing. balance(account) sums the entries."""

    def __init__(self):
        raise NotImplementedError("__init__ is not implemented yet")

    def post(self, key, debit, credit, amount):
        raise NotImplementedError("post is not implemented yet")

    def balance(self, account):
        raise NotImplementedError("balance is not implemented yet")
`,
    solution: String.raw`class Ledger:
    """Double-entry ledger with idempotency keys.
    post(key, debit, credit, amount): moves money, returns
    a tx id. A repeated key returns the original tx id and
    moves nothing. balance(account) sums the entries."""

    def __init__(self):
        self._balances = {}
        self._keys = {}
        self._next = 1

    def post(self, key, debit, credit, amount):
        if key in self._keys:
            return self._keys[key]
        if amount <= 0:
            raise ValueError("amount must be positive")
        tx = "tx-%d" % self._next
        self._next += 1
        self._balances[debit] = self._balances.get(debit, 0) - amount
        self._balances[credit] = self._balances.get(credit, 0) + amount
        self._keys[key] = tx
        return tx

    def balance(self, account):
        return self._balances.get(account, 0)
`,
    tests: String.raw`def test_moves_money():
    led = Ledger()
    assert led.post("k1", "alice", "bob", 100) == "tx-1"
    assert led.balance("alice") == -100
    assert led.balance("bob") == 100


def test_duplicate_key_moves_nothing():
    led = Ledger()
    assert led.post("k1", "alice", "bob", 100) == "tx-1"
    assert led.post("k1", "alice", "bob", 100) == "tx-1"
    assert led.balance("alice") == -100
    assert led.balance("bob") == 100


def test_second_payment_counts_up():
    led = Ledger()
    led.post("k1", "alice", "bob", 100)
    assert led.post("k2", "alice", "bob", 50) == "tx-2"
    assert led.balance("alice") == -150


def test_negative_amount_rejected():
    led = Ledger()
    try:
        led.post("k1", "alice", "bob", -5)
    except ValueError:
        pass
    else:
        raise AssertionError("negative amount was accepted")
    assert led.balance("alice") == 0


def test_unknown_account_is_zero():
    led = Ledger()
    assert led.balance("nobody") == 0


def _run_tests():
    tests = [
        ("moves money", test_moves_money),
        ("duplicate key moves nothing", test_duplicate_key_moves_nothing),
        ("second payment counts up", test_second_payment_counts_up),
        ("negative amount rejected", test_negative_amount_rejected),
        ("unknown account is zero", test_unknown_account_is_zero)
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "Check the idempotency key before touching any balance.",
      "Record the key with its transaction id when the post succeeds, and return the stored id on a repeat.",
      "Minimal fix: if key in self._keys: return it; validate amount; apply -amount to debit and +amount to credit; store the key.",
    ],
  },
  bugHunt: {
    title: "The ledger that charges twice",
    prompt: `A customer was charged twice for one purchase after a network timeout made the client retry. The ledger below is the suspect — only the idempotency handling is wrong. Find the bug and fix it.`,
    starter: String.raw`class Ledger:
    def __init__(self):
        self._balances = {}
        self._keys = {}
        self._next = 1

    def post(self, key, debit, credit, amount):
        if amount <= 0:
            raise ValueError("amount must be positive")
        tx = "tx-%d" % self._next
        self._next += 1
        self._balances[debit] = self._balances.get(debit, 0) - amount
        self._balances[credit] = self._balances.get(credit, 0) + amount
        self._keys[key] = tx
        return tx

    def balance(self, account):
        return self._balances.get(account, 0)
`,
    solution: String.raw`class Ledger:
    def __init__(self):
        self._balances = {}
        self._keys = {}
        self._next = 1

    def post(self, key, debit, credit, amount):
        if key in self._keys:
            return self._keys[key]
        if amount <= 0:
            raise ValueError("amount must be positive")
        tx = "tx-%d" % self._next
        self._next += 1
        self._balances[debit] = self._balances.get(debit, 0) - amount
        self._balances[credit] = self._balances.get(credit, 0) + amount
        self._keys[key] = tx
        return tx

    def balance(self, account):
        return self._balances.get(account, 0)
`,
    tests: String.raw`def test_duplicate_key_moves_nothing():
    led = Ledger()
    assert led.post("k1", "alice", "bob", 100) == "tx-1"
    assert led.post("k1", "alice", "bob", 100) == "tx-1"
    assert led.balance("alice") == -100
    assert led.balance("bob") == 100


def test_new_key_still_posts():
    led = Ledger()
    led.post("k1", "alice", "bob", 100)
    assert led.post("k2", "alice", "bob", 50) == "tx-2"


def _run_tests():
    tests = [
        ("duplicate key moves nothing", test_duplicate_key_moves_nothing),
        ("new key still posts", test_new_key_still_posts)
    ]
    passed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS: {name}")
            passed += 1
        except Exception as e:
            print(f"FAIL: {name} — {e}")
    print(f"RESULT: {passed}/{len(tests)} passed")


_run_tests()
`,
    hints: [
      "The ledger records the key — but when does it look at it?",
      "The key is stored after the money moves, and never checked before moving it. A retry is just a second charge.",
      "Minimal fix: at the top of post, return the stored tx id when the key is already known.",
    ],
  },
  quiz: [
    {
      question: "A client retries a charge after a timeout. What stops the customer being billed twice?",
      options: [
        "The timeout",
        "The idempotency key — the server recognises the retry and returns the original result without moving money again",
        "The refund API",
        "The balance cache",
      ],
      answer: 1,
      explain: "Without the key, a retry is a second charge. The key makes the retry a no-op that returns the first result.",
    },
    {
      question: "Why is a payment written as two ledger entries, not one?",
      options: [
        "It is faster",
        "Double-entry: a debit and a credit that sum to zero, so the ledger is auditable and money is never created or destroyed",
        "Databases need two rows",
        "Refunds need it",
      ],
      answer: 1,
      explain: "The two entries summing to zero is the invariant. A transfer that writes one side is a bug that creates money.",
    },
    {
      question: "The cached balance and the ledger disagree. Which one wins?",
      options: [
        "The cache — it is faster",
        "The ledger — balances are derived, the entries are the truth",
        "The newer one",
        "The payment provider",
      ],
      answer: 1,
      explain: "Balances are a read model for speed. The ledger entries are the truth, and reconciliation replays them.",
    },
    {
      question: "Where must the idempotency key be stored relative to sending the response?",
      options: [
        "After the response",
        "Before — the key and its result must be stored first, so a retry after a lost response still finds them",
        "It does not matter",
        "Only for refunds",
      ],
      answer: 1,
      explain: "If the response is lost after the charge, the retry is the only thing standing between the user and a double charge.",
    },
    {
      question: "Reconciliation finds the ledger and the provider disagree by 50. What does that mean?",
      options: [
        "Nothing — small differences are normal",
        "A case to investigate: a mismatch found in minutes is a support ticket, found in a quarter it is a fraud investigation",
        "The provider is wrong",
        "The ledger is wrong",
      ],
      answer: 1,
      explain: "Reconciliation exists to catch exactly this. Finding it fast is the difference between a ticket and an investigation.",
    },
  ],
};
