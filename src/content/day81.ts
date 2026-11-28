import type { DayContent } from "./types";

export const day81: DayContent = {
  day: 81,
  phase: 5,
  kind: "content",
  title: "FastAPI production patterns",
  concept: "Lifespan, DI and middleware",
  minutes: 80,
  sections: [
    {
      heading: "Lifespan: start up once, tear down once",
      text: `A production service does expensive work once at startup — open the database pool, load the model, warm the cache — and releases it once at shutdown. FastAPI calls this a lifespan: code before the yield runs at startup, code after it runs at shutdown. If you open a connection per request instead, you pay the cost on every call and exhaust the pool under load. If you skip the teardown, connections leak on every deploy and restart.`,
      examples: [
        {
          title: "Startup then shutdown",
          code: String.raw`class App:
    def __init__(self):
        self.state = {}
        self.started = False
        self.stopped = False

    def lifespan(self):
        self.state["db"] = "connected"
        self.state["model"] = "loaded"
        self.started = True
        yield
        self.state.clear()
        self.stopped = True

app = App()
gen = app.lifespan()
next(gen)
print("started:", app.started, "state:", sorted(app.state))
try:
    next(gen)
except StopIteration:
    pass
print("stopped:", app.stopped, "state:", app.state)`,
          expectedOutput: "started: True state: ['db', 'model']\nstopped: True state: {}",
        },
      ],
    },
    {
      heading: "Dependency injection: pass the pieces in",
      text: `Dependency injection means a handler never builds its own database connection or client — it receives them as arguments. That makes the handler testable (pass a fake in the test) and makes the lifetime explicit (one shared pool, not one connection per request). In FastAPI this is Depends; the pattern is the same in any framework: the route declares what it needs, the framework supplies it.`,
      examples: [
        {
          title: "Dependencies passed in, not built inside",
          code: String.raw`def get_db():
    return "db-connection"

def get_user(db):
    return {"id": 7, "name": "pavan", "db": db}

def handler(user):
    return f"hello {user['name']} via {user['db']}"

print(handler(get_user(get_db())))`,
          expectedOutput: "hello pavan via db-connection",
        },
      ],
    },
    {
      heading: "Middleware: the onion around every request",
      text: `Middleware wraps every request: logging, auth, rate limiting, request IDs, error handling. Each layer calls the next one inward, and the response travels back out through the same layers. Order matters: the first middleware registered is the outermost, so it sees the request first and the response last. Auth usually sits outside the route but inside logging, so denied requests still get logged. A middleware that returns early short-circuits the whole chain — useful for auth, dangerous if it swallows errors silently.`,
      examples: [
        {
          title: "Logging outside auth, handler inside",
          code: String.raw`def logging_mw(handler):
    def wrapped(req):
        print("log: request", req)
        res = handler(req)
        print("log: response", res)
        return res
    return wrapped

def auth_mw(handler):
    def wrapped(req):
        if req.get("token") != "secret":
            return "401 unauthorised"
        return handler(req)
    return wrapped

def core(req):
    return "200 ok"

app = logging_mw(auth_mw(core))
print(app({"token": "secret"}))
print(app({"token": "wrong"}))`,
          expectedOutput: "log: request {'token': 'secret'}\nlog: response 200 ok\n200 ok\nlog: request {'token': 'wrong'}\nlog: response 401 unauthorised\n401 unauthorised",
        },
      ],
    },
  ],
  challenge: {
    title: "Production app skeleton: lifespan, DI and middleware",
    prompt: `Build the App class from the starter: register_middleware appends a middleware, handle runs the route wrapped by middleware (first registered = outermost), and lifespan is a generator that sets state['db'] = 'connected' at startup and clears state at shutdown.`,
    starter: String.raw`class App:
    """Mini production-style app: lifespan, DI, middleware.
    register_middleware adds a middleware (applied outermost first).
    handle(req) runs middleware around the route handler.
    lifespan() is a generator: code before yield runs at startup,
    code after yield runs at shutdown."""

    def __init__(self):
        self.state = {}
        self.middlewares = []
        self.routes = {}

    def route(self, path):
        def deco(fn):
            self.routes[path] = fn
            return fn
        return deco

    def register_middleware(self, mw):
        raise NotImplementedError("register_middleware is not implemented yet")

    def handle(self, req):
        raise NotImplementedError("handle is not implemented yet")

    def lifespan(self):
        raise NotImplementedError("lifespan is not implemented yet")
`,
    solution: String.raw`class App:
    """Mini production-style app: lifespan, DI, middleware.
    register_middleware adds a middleware (applied outermost first).
    handle(req) runs middleware around the route handler.
    lifespan() is a generator: code before yield runs at startup,
    code after yield runs at shutdown."""

    def __init__(self):
        self.state = {}
        self.middlewares = []
        self.routes = {}

    def route(self, path):
        def deco(fn):
            self.routes[path] = fn
            return fn
        return deco

    def register_middleware(self, mw):
        self.middlewares.append(mw)

    def handle(self, req):
        handler = self.routes.get(req["path"])
        if handler is None:
            return "404 not found"
        for mw in reversed(self.middlewares):
            handler = mw(handler)
        return handler(req)

    def lifespan(self):
        self.state["db"] = "connected"
        self.started = True
        yield
        self.state.clear()
        self.stopped = True
`,
    tests: String.raw`def build_app():
    app = App()
    order = []

    def mw_a(handler):
        def wrapped(req):
            order.append("a-in")
            res = handler(req)
            order.append("a-out")
            return res
        return wrapped

    def mw_b(handler):
        def wrapped(req):
            order.append("b-in")
            res = handler(req)
            order.append("b-out")
            return res
        return wrapped

    app.register_middleware(mw_a)
    app.register_middleware(mw_b)

    @app.route("/chat")
    def chat(req):
        order.append("handler")
        return "ok"

    return app, order


def test_middleware_order():
    app, order = build_app()
    assert app.handle({"path": "/chat"}) == "ok"
    assert order == ["a-in", "b-in", "handler", "b-out", "a-out"], order


def test_unknown_route():
    app, _ = build_app()
    assert app.handle({"path": "/nope"}) == "404 not found"


def test_lifespan_startup_shutdown():
    app = App()
    gen = app.lifespan()
    next(gen)
    assert app.state.get("db") == "connected"
    assert app.started is True
    try:
        next(gen)
    except StopIteration:
        pass
    assert app.state == {}
    assert app.stopped is True


def test_middleware_can_short_circuit():
    app = App()

    def block(handler):
        def wrapped(req):
            return "403 forbidden"
        return wrapped

    app.register_middleware(block)

    @app.route("/x")
    def x(req):
        return "should not run"

    assert app.handle({"path": "/x"}) == "403 forbidden"

def _run_tests():
    tests = [
        ("middleware runs outermost first", test_middleware_order),
        ("unknown route is 404", test_unknown_route),
        ("lifespan starts and stops cleanly", test_lifespan_startup_shutdown),
        ("middleware can short-circuit", test_middleware_can_short_circuit),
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
      "Middleware wrap in a loop: start from the route handler and wrap it once per middleware, innermost first.",
      "For the order, remember the first registered middleware must run first \u2014 think about which end of the list to start wrapping from.",
      "Minimal fix: handle wraps with for mw in reversed(self.middlewares); lifespan sets state, yields, then clears it.",
    ],
  },
  bugHunt: {
    title: "Middleware running inside-out",
    prompt: `Logging shows auth running before the request logger, so denied requests never appear in the logs. The middleware list is registered logging-first, auth-second — but they run in the opposite order. Find the bug.`,
    starter: String.raw`class App:
    def __init__(self):
        self.state = {}
        self.middlewares = []
        self.routes = {}

    def route(self, path):
        def deco(fn):
            self.routes[path] = fn
            return fn
        return deco

    def register_middleware(self, mw):
        self.middlewares.append(mw)

    def handle(self, req):
        handler = self.routes.get(req["path"])
        if handler is None:
            return "404 not found"
        for mw in self.middlewares:
            handler = mw(handler)
        return handler(req)

    def lifespan(self):
        self.state["db"] = "connected"
        yield
        self.state.clear()
`,
    solution: String.raw`class App:
    def __init__(self):
        self.state = {}
        self.middlewares = []
        self.routes = {}

    def route(self, path):
        def deco(fn):
            self.routes[path] = fn
            return fn
        return deco

    def register_middleware(self, mw):
        self.middlewares.append(mw)

    def handle(self, req):
        handler = self.routes.get(req["path"])
        if handler is None:
            return "404 not found"
        for mw in reversed(self.middlewares):
            handler = mw(handler)
        return handler(req)

    def lifespan(self):
        self.state["db"] = "connected"
        yield
        self.state.clear()
`,
    tests: String.raw`def test_first_registered_is_outermost():
    app = App()
    order = []

    def mw_a(handler):
        def wrapped(req):
            order.append("a")
            return handler(req)
        return wrapped

    def mw_b(handler):
        def wrapped(req):
            order.append("b")
            return handler(req)
        return wrapped

    app.register_middleware(mw_a)
    app.register_middleware(mw_b)

    @app.route("/x")
    def x(req):
        return "ok"

    app.handle({"path": "/x"})
    assert order == ["a", "b"], f"middleware ran in order {order}, expected a then b"


def test_route_still_works():
    app = App()

    @app.route("/x")
    def x(req):
        return "ok"

    assert app.handle({"path": "/x"}) == "ok"

def _run_tests():
    tests = [
        ("first registered middleware is outermost", test_first_registered_is_outermost),
        ("route still works", test_route_still_works),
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
      "The registration order is logging then auth, but the observed order is auth then logging. Where does handle() apply the list?",
      "Wrapping in list order makes the LAST middleware the outermost. Which end should be wrapped first?",
      "Minimal fix: wrap with for mw in reversed(self.middlewares) so the first registered middleware is outermost.",
    ],
  },
  quiz: [
    {
      question: "Why does a production service open its database pool in the lifespan, not per request?",
      options: [
        "It is shorter to write",
        "Opening a connection per request is slow and exhausts the pool under load; one shared pool is opened once at startup",
        "The database only allows one connection ever",
        "Per-request pools are faster",
      ],
      answer: 1,
      explain: "Startup work runs once; per-request setup repeats the cost on every call and leaks connections under load.",
    },
    {
      question: "What does dependency injection buy you in a route handler?",
      options: [
        "Faster routing",
        "The handler receives its database and clients as arguments, so it is testable with fakes and its lifetimes are explicit",
        "Automatic caching",
        "Free authentication",
      ],
      answer: 1,
      explain: "A handler that builds its own dependencies cannot be tested without the real database, and hides how resources are shared.",
    },
    {
      question: "The first middleware you register is\u2026",
      options: [
        "The innermost, running last",
        "The outermost: it sees the request first and the response last",
        "Skipped on the first request",
        "Only used for errors",
      ],
      answer: 1,
      explain: "Middleware forms an onion. First registered wraps everything else, so it runs first on the way in and last on the way out.",
    },
    {
      question: "A middleware returns a 403 without calling the next handler. What happens?",
      options: [
        "The request continues to the route anyway",
        "The chain short-circuits: the route never runs and the 403 goes back out through the outer layers",
        "The server crashes",
        "The request is retried",
      ],
      answer: 1,
      explain: "Short-circuiting is how auth works \u2014 but it must still pass through the outer layers (like logging) on the way out.",
    },
    {
      question: "Your service leaks database connections on every deploy. The most likely cause is\u2026",
      options: [
        "Too many routes",
        "The lifespan teardown never closes the pool, so connections are abandoned at shutdown",
        "The middleware is too slow",
        "The model is too big",
      ],
      answer: 1,
      explain: "Startup without a matching teardown leaks resources. The code after the lifespan yield is where cleanup belongs.",
    },
  ],
};
