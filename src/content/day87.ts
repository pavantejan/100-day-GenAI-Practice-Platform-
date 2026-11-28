import type { DayContent } from "./types";

export const day87: DayContent = {
  day: 87,
  phase: 5,
  kind: "content",
  title: "Background jobs and queues",
  concept: "Async job queue for long-running indexing",
  minutes: 80,
  sections: [
    {
      heading: "Some work does not belong in the request",
      text: `Indexing a 500-page document takes minutes; an HTTP request that waits minutes will time out, and the user will retry it — creating a second indexing job. Long work belongs in a background job: the request enqueues the job and returns a job id immediately, a worker picks it up, and the client polls the job status. The API stays fast, the work still happens, and a retry is just a status check instead of a duplicate job.`,
      examples: [
        {
          title: "Enqueue now, run later",
          code: String.raw`queue = []

def submit(job):
    queue.append({"job": job, "status": "pending"})

def run_next():
    item = queue.pop(0)
    item["status"] = "done"
    return item

submit("index doc A")
submit("index doc B")
print(run_next())
print("remaining:", len(queue))`,
          expectedOutput: "{'job': 'index doc A', 'status': 'done'}\nremaining: 1",
        },
      ],
    },
    {
      heading: "Retries with a limit",
      text: `Background jobs fail — the embedding service hiccups, the file is briefly locked. A job that fails should retry, but never forever: cap the attempts (three is a good default), and after the cap the job stays failed with its error recorded, for a human to inspect. Unlimited retries turn one broken document into an infinite loop that eats the whole worker pool. Idempotency matters too: a retried job must not index the same document twice.`,
      examples: [
        {
          title: "Fail twice, succeed on the third try",
          code: String.raw`job = {"id": 1, "status": "pending", "attempts": 0}

def run(job):
    job["attempts"] += 1
    if job["attempts"] < 3:
        job["status"] = "failed"
    else:
        job["status"] = "done"
    return job["status"]

print([run(job) for _ in range(3)])
print(job)`,
          expectedOutput: "['failed', 'failed', 'done']\n{'id': 1, 'status': 'done', 'attempts': 3}",
        },
      ],
    },
    {
      heading: "Status is the interface",
      text: `The client only ever sees the job status: pending, running, done, failed. Keep that state in a store the API and the worker both read — a database table or Redis, not worker memory, or a restart loses every in-flight job. A status endpoint plus a small dashboard (how many pending, how many failed) is the difference between a queue you operate and a queue you guess about.`,
      examples: [
        {
          title: "Counting jobs by status",
          code: String.raw`jobs = [
    {"id": 1, "status": "done"},
    {"id": 2, "status": "pending"},
    {"id": 3, "status": "failed"},
]
print("done:", sum(1 for j in jobs if j["status"] == "done"))
print("pending:", [j["id"] for j in jobs if j["status"] == "pending"])`,
          expectedOutput: "done: 1\npending: [2]",
        },
      ],
    },
  ],
  challenge: {
    title: "Async job queue with retries",
    prompt: `Implement JobQueue: submit(payload) returns a new job id and queues the job as pending; run_next() runs the next job that is pending (or failed with attempts left): a job whose payload contains 'fail' fails on attempts 1-2 and succeeds on attempt 3, other jobs succeed at once; return the job id run, or None when nothing is runnable; status(job_id) returns the status string.`,
    starter: String.raw`class JobQueue:
    """In-memory async job queue for long-running work.
    submit(payload) returns a job id and queues the job.
    run_next() runs the next pending job: jobs whose payload
    contains 'fail' fail twice then succeed on the third try;
    other jobs succeed at once. Failed jobs retry up to 3
    attempts, then stay 'failed'. status(job_id) returns the
    job's status string."""

    def __init__(self):
        self.jobs = {}
        self.order = []
        self.next_id = 1

    def submit(self, payload):
        raise NotImplementedError("submit is not implemented yet")

    def run_next(self):
        raise NotImplementedError("run_next is not implemented yet")

    def status(self, job_id):
        raise NotImplementedError("status is not implemented yet")
`,
    solution: String.raw`class JobQueue:
    """In-memory async job queue for long-running work.
    submit(payload) returns a job id and queues the job.
    run_next() runs the next pending job: jobs whose payload
    contains 'fail' fail twice then succeed on the third try;
    other jobs succeed at once. Failed jobs retry up to 3
    attempts, then stay 'failed'. status(job_id) returns the
    job's status string."""

    def __init__(self):
        self.jobs = {}
        self.order = []
        self.next_id = 1

    def submit(self, payload):
        job_id = self.next_id
        self.next_id += 1
        self.jobs[job_id] = {"payload": payload, "status": "pending", "attempts": 0}
        self.order.append(job_id)
        return job_id

    def run_next(self):
        for job_id in self.order:
            job = self.jobs[job_id]
            if job["status"] in ("pending", "failed") and job["attempts"] < 3:
                job["attempts"] += 1
                if "fail" in job["payload"] and job["attempts"] < 3:
                    job["status"] = "failed"
                else:
                    job["status"] = "done"
                return job_id
        return None

    def status(self, job_id):
        return self.jobs[job_id]["status"]
`,
    tests: String.raw`def test_submit_and_run():
    q = JobQueue()
    jid = q.submit("index doc A")
    assert q.status(jid) == "pending"
    assert q.run_next() == jid
    assert q.status(jid) == "done"


def test_fifo_order():
    q = JobQueue()
    a = q.submit("job a")
    b = q.submit("job b")
    assert q.run_next() == a
    assert q.run_next() == b


def test_failing_job_retries_then_succeeds():
    q = JobQueue()
    jid = q.submit("fail this one")
    assert q.run_next() == jid
    assert q.status(jid) == "failed"
    assert q.run_next() == jid
    assert q.status(jid) == "failed"
    assert q.run_next() == jid
    assert q.status(jid) == "done"


def test_empty_queue_returns_none():
    q = JobQueue()
    assert q.run_next() is None


def test_ids_are_unique():
    q = JobQueue()
    a = q.submit("x")
    b = q.submit("y")
    assert a != b

def _run_tests():
    tests = [
        ("submit and run", test_submit_and_run),
        ("FIFO order", test_fifo_order),
        ("failing job retries then succeeds", test_failing_job_retries_then_succeeds),
        ("empty queue returns None", test_empty_queue_returns_none),
        ("job ids are unique", test_ids_are_unique),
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
      "Keep jobs in a dict by id and an order list for FIFO; attempts count per job.",
      "run_next scans in order for a job that is pending, or failed with attempts < 3.",
      "Minimal fix: 'fail' payloads stay 'failed' while attempts < 3 and become 'done' on the third; everything else is 'done' at once.",
    ],
  },
  bugHunt: {
    title: "The job that failed once and vanished",
    prompt: `Indexing jobs that hit a transient error never complete: they fail once and sit there forever, even though the queue is supposed to retry them. Successful jobs work fine. Find the bug.`,
    starter: String.raw`class JobQueue:
    def __init__(self):
        self.jobs = {}
        self.order = []
        self.next_id = 1

    def submit(self, payload):
        job_id = self.next_id
        self.next_id += 1
        self.jobs[job_id] = {"payload": payload, "status": "pending", "attempts": 0}
        self.order.append(job_id)
        return job_id

    def run_next(self):
        for job_id in self.order:
            job = self.jobs[job_id]
            if job["status"] == "pending":
                job["status"] = "done"
                return job_id
        return None

    def status(self, job_id):
        return self.jobs[job_id]["status"]
`,
    solution: String.raw`class JobQueue:
    """In-memory async job queue for long-running work.
    submit(payload) returns a job id and queues the job.
    run_next() runs the next pending job: jobs whose payload
    contains 'fail' fail twice then succeed on the third try;
    other jobs succeed at once. Failed jobs retry up to 3
    attempts, then stay 'failed'. status(job_id) returns the
    job's status string."""

    def __init__(self):
        self.jobs = {}
        self.order = []
        self.next_id = 1

    def submit(self, payload):
        job_id = self.next_id
        self.next_id += 1
        self.jobs[job_id] = {"payload": payload, "status": "pending", "attempts": 0}
        self.order.append(job_id)
        return job_id

    def run_next(self):
        for job_id in self.order:
            job = self.jobs[job_id]
            if job["status"] in ("pending", "failed") and job["attempts"] < 3:
                job["attempts"] += 1
                if "fail" in job["payload"] and job["attempts"] < 3:
                    job["status"] = "failed"
                else:
                    job["status"] = "done"
                return job_id
        return None

    def status(self, job_id):
        return self.jobs[job_id]["status"]
`,
    tests: String.raw`def test_failing_job_is_retried():
    q = JobQueue()
    jid = q.submit("fail this one")
    q.run_next()
    assert q.status(jid) == "failed"
    # a failed job must be picked up again, not abandoned
    assert q.run_next() == jid


def test_good_job_still_completes():
    q = JobQueue()
    jid = q.submit("index doc")
    q.run_next()
    assert q.status(jid) == "done"

def _run_tests():
    tests = [
        ("failing job is retried", test_failing_job_is_retried),
        ("good job still completes", test_good_job_still_completes),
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
      "run_next only picks up jobs with status 'pending'. What status does a failed job have?",
      "A failed job is never pending again, so the scan skips it forever \u2014 the retry logic does not exist.",
      "Minimal fix: run_next must also pick up 'failed' jobs with attempts left, and track attempts so they fail twice then succeed.",
    ],
  },
  quiz: [
    {
      question: "Why move document indexing out of the HTTP request?",
      options: [
        "It is more fun",
        "Long work times out the request and a user retry creates a duplicate job; a queue returns a job id at once",
        "HTTP cannot handle documents",
        "Queues are faster",
      ],
      answer: 1,
      explain: "The request/response cycle is for fast work. Slow work needs a job, a worker and a status check.",
    },
    {
      question: "Why cap job retries at three instead of retrying forever?",
      options: [
        "Three is lucky",
        "Unlimited retries turn one broken document into an infinite loop that eats the worker pool",
        "Workers can only count to three",
        "Databases only store three attempts",
      ],
      answer: 1,
      explain: "A permanent failure must land in a failed state with its error recorded, for a human \u2014 not loop forever.",
    },
    {
      question: "Why must job state live in a shared store, not worker memory?",
      options: [
        "Memory is slow",
        "A worker restart would lose every in-flight job; the API and worker must both read the same state",
        "Memory is expensive",
        "Jobs are too big",
      ],
      answer: 1,
      explain: "State in one process dies with that process. A shared store survives restarts and lets the API report status.",
    },
    {
      question: "What makes a retried job safe?",
      options: [
        "Nothing",
        "Idempotency: running it twice must not index the same document twice",
        "A faster worker",
        "A bigger queue",
      ],
      answer: 1,
      explain: "Retries re-run work. If the work is not idempotent, the retry creates duplicates.",
    },
    {
      question: "A client polls a job and sees 'pending' for an hour. What should you check first?",
      options: [
        "The client's clock",
        "Whether a worker is actually running and picking jobs up \u2014 the queue may be backed up or the worker dead",
        "The model version",
        "The cache TTL",
      ],
      answer: 1,
      explain: "A stuck pending job is usually a dead or stalled worker, not a slow job. Check worker health and queue depth.",
    },
  ],
};
