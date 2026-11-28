import type { DayContent } from "./types";

/**
 * Day 48 — MCP: servers, tools, resources.
 * Verified with scripts/verify-content.mjs (solution passes, buggy fails).
 */
export const day48: DayContent = {
  day: 48,
  phase: 3,
  kind: "content",
  title: "MCP: servers, tools, resources",
  concept: "An MCP server exposing 2 tools",
  minutes: 80,
  sections: [
    {
      heading: "One protocol for every tool",
      text: `Every agent framework invents its own way to call tools — until you have five agents and five tool formats. MCP, the Model Context Protocol, is the shared answer: one JSON-RPC protocol where a **server** exposes **tools** (functions the model can call) and **resources** (data the model can read), and any MCP **client** — any agent, any app — can use them without custom code.

The exchange is plain JSON. The client sends a request like \`{"method": "tools/list"}\` and gets back the tools with their names, descriptions and argument schemas — the same contract from Day 42, now over a protocol. To call one, it sends \`{"method": "tools/call", "params": {"name": "search_notes", "arguments": {"query": "paris"}}}\` and gets the result back.

The win is reuse. A search tool written once as an MCP server works in your LangGraph agent, your AutoGen pair, and your colleague's chatbot — no rewriting, no re-plumbing.`,
      examples: [
        {
          title: "A tools/list request and response",
          code: String.raw`request = {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}}
print(request["method"])

tools = [
    {"name": "search_notes", "description": "Search saved notes"},
    {"name": "add_numbers", "description": "Add two numbers"},
]
print([tool["name"] for tool in tools])`,
          expectedOutput: "tools/list\n['search_notes', 'add_numbers']",
        },
        {
          title: "A tools/call request",
          code: String.raw`request = {
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {"name": "add_numbers", "arguments": {"a": 3, "b": 4}},
}
print(request["params"]["name"])
print(request["params"]["arguments"])`,
          expectedOutput: "add_numbers\n{'a': 3, 'b': 4}",
        },
      ],
    },
    {
      heading: "Tools do, resources read",
      text: `Tools and resources look similar but answer different questions. A **tool** does something: search, compute, send, write. It takes arguments and has side effects, so it needs the same validation as any tool call. A **resource** is read-only data with a URI — a note, a document, a config file — that the client can read with \`resources/read\`.

The split matters for safety. A client can read every resource without risk, but a tool call can change the world, so tools get the approval gates and allowlists from Days 45 and 51. When you design an MCP server, ask for each capability: does this change anything? If yes, it is a tool. If no, it is a resource.

Errors are part of the protocol too. An unknown tool, a missing argument, a resource that does not exist — each comes back as a structured error dict, not a crash, so the calling agent can read the error and try something else.`,
      examples: [
        {
          title: "Dispatch a call by tool name",
          code: String.raw`def search_notes(query):
    notes = ["Paris trip ideas", "Hyderabad restaurants"]
    return [n for n in notes if query.lower() in n.lower()]


def add_numbers(a, b):
    return a + b


TOOLS = {"search_notes": search_notes, "add_numbers": add_numbers}
name = "search_notes"
print(TOOLS[name]("paris"))
print(TOOLS["add_numbers"](3, 4))`,
          expectedOutput: "['Paris trip ideas']\n7",
        },
      ],
    },
    {
      heading: "Why it matters in production",
      text: `MCP turns tools into infrastructure. Instead of every agent reimplementing search, every team ships one search server, versions it, monitors it, and every agent that speaks MCP gets it for free. When the search backend changes, one server changes — not ten agents.

It also makes the security boundary explicit. The server decides which tools exist and what they may touch; the client only asks. A compromised or confused agent cannot call a tool the server never exposed, and the server's logs show every call, every argument, every error.

> Why it matters in production: your capstone research assistant will use MCP tools for search and fetch. Build the server once, with validation and structured errors, and the agent — and every future agent — just connects.`,
      examples: [
        {
          title: "An unknown tool returns a structured error",
          code: String.raw`TOOLS = {"add_numbers": lambda a, b: a + b}


def call_tool(name, args):
    if name not in TOOLS:
        return {"error": "unknown tool: " + name}
    return {"result": TOOLS[name](**args)}


print(call_tool("add_numbers", {"a": 3, "b": 4}))
print(call_tool("delete_everything", {}))`,
          expectedOutput: "{'result': 7}\n{'error': 'unknown tool: delete_everything'}",
        },
      ],
    },
  ],
  challenge: {
    title: "Build an MCP server exposing 2 tools",
    prompt: `Implement the \`MCPServer\` class below. Register tools (name, description, function, required arguments) and resources (URI -> text). \`handle(request)\` dispatches JSON-RPC-style dicts: "tools/list" returns the tool contracts, "tools/call" validates the name and required arguments and returns {"result": ...} or {"error": ...}, "resources/list" returns the URIs, and "resources/read" returns {"contents": ...} or {"error": ...}. Unknown methods return {"error": ...}.`,
    starter: String.raw`class MCPServer:
    """A tiny in-process MCP server: tools + resources over dicts."""

    def __init__(self):
        self.tools = {}
        self.resources = {}

    def register_tool(self, name, description, fn, required):
        """Register a tool. required is the list of argument names."""
        raise NotImplementedError("MCPServer.register_tool is not implemented yet")

    def register_resource(self, uri, text):
        """Register a read-only resource."""
        raise NotImplementedError("MCPServer.register_resource is not implemented yet")

    def handle(self, request):
        """Dispatch a {"method": ..., "params": {...}} request dict.
        Returns a response dict with "result" or "error"."""
        raise NotImplementedError("MCPServer.handle is not implemented yet")
`,
    solution: String.raw`class MCPServer:
    """A tiny in-process MCP server: tools + resources over dicts."""

    def __init__(self):
        self.tools = {}
        self.resources = {}

    def register_tool(self, name, description, fn, required):
        """Register a tool. required is the list of argument names."""
        self.tools[name] = {
            "name": name,
            "description": description,
            "fn": fn,
            "required": required,
        }

    def register_resource(self, uri, text):
        """Register a read-only resource."""
        self.resources[uri] = text

    def handle(self, request):
        """Dispatch a {"method": ..., "params": {...}} request dict.
        Returns a response dict with "result" or "error"."""
        method = request.get("method")
        params = request.get("params", {})
        if method == "tools/list":
            return {"result": [
                {"name": t["name"], "description": t["description"]}
                for t in self.tools.values()
            ]}
        if method == "tools/call":
            name = params.get("name")
            if name not in self.tools:
                return {"error": "unknown tool: " + str(name)}
            tool = self.tools[name]
            args = params.get("arguments", {})
            for required_arg in tool["required"]:
                if required_arg not in args:
                    return {"error": "missing argument: " + required_arg}
            return {"result": tool["fn"](**args)}
        if method == "resources/list":
            return {"result": [{"uri": uri} for uri in self.resources]}
        if method == "resources/read":
            uri = params.get("uri")
            if uri not in self.resources:
                return {"error": "unknown resource: " + str(uri)}
            return {"result": {"contents": self.resources[uri]}}
        return {"error": "unknown method: " + str(method)}
`,
    tests: String.raw`def build_server():
    server = MCPServer()
    notes = ["Paris trip ideas", "Hyderabad restaurants", "Paris museums"]

    def search_notes(query):
        return [n for n in notes if query.lower() in n.lower()]

    server.register_tool("search_notes", "Search saved notes", search_notes, ["query"])
    server.register_tool("add_numbers", "Add two numbers", lambda a, b: a + b, ["a", "b"])
    server.register_resource("notes://paris", "Paris trip ideas")
    return server


def test_tools_list():
    server = build_server()
    result = server.handle({"method": "tools/list", "params": {}})
    names = sorted(t["name"] for t in result["result"])
    assert names == ["add_numbers", "search_notes"]


def test_call_search_tool():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "search_notes", "arguments": {"query": "paris"}},
    })
    assert result["result"] == ["Paris trip ideas", "Paris museums"]


def test_call_add_tool():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "add_numbers", "arguments": {"a": 3, "b": 4}},
    })
    assert result["result"] == 7


def test_unknown_tool_is_error():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "delete_everything", "arguments": {}},
    })
    assert "error" in result
    assert "unknown tool" in result["error"]


def test_missing_argument_is_error():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "search_notes", "arguments": {}},
    })
    assert "error" in result
    assert "missing argument" in result["error"]


def test_resources_list_and_read():
    server = build_server()
    listed = server.handle({"method": "resources/list", "params": {}})
    assert listed["result"] == [{"uri": "notes://paris"}]
    read = server.handle({"method": "resources/read", "params": {"uri": "notes://paris"}})
    assert read["result"] == {"contents": "Paris trip ideas"}
    missing = server.handle({"method": "resources/read", "params": {"uri": "notes://nowhere"}})
    assert "error" in missing


def test_unknown_method_is_error():
    server = build_server()
    result = server.handle({"method": "prompts/list", "params": {}})
    assert "error" in result


def _run_tests():
    tests = [
        ("tools/list returns both tools", test_tools_list),
        ("tools/call runs search_notes", test_call_search_tool),
        ("tools/call runs add_numbers", test_call_add_tool),
        ("unknown tool returns an error", test_unknown_tool_is_error),
        ("missing argument returns an error", test_missing_argument_is_error),
        ("resources list and read", test_resources_list_and_read),
        ("unknown method returns an error", test_unknown_method_is_error),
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
      "handle reads request['method'] and branches: tools/list returns the contracts, tools/call looks the tool up by name, resources/list returns the URIs, resources/read returns the text.",
      "Every failure path returns a dict with an 'error' key — unknown tool, missing argument, unknown resource, unknown method — instead of raising.",
      "Minimal fix: in tools/call, check name in self.tools, then check each required argument is in params['arguments'], then return {'result': tool['fn'](**args)}.",
    ],
  },
  bugHunt: {
    title: "The server that always runs the first tool",
    prompt: `This MCP server lists its tools correctly, but every call runs the same tool — asking for \`add_numbers\` returns search results. The dispatch ignores the requested name. The tests below pin down the behaviour. Only the tool lookup in \`handle\` is wrong; registration and resources are fine.`,
    starter: String.raw`class MCPServer:
    def __init__(self):
        self.tools = {}
        self.resources = {}

    def register_tool(self, name, description, fn, required):
        self.tools[name] = {
            "name": name,
            "description": description,
            "fn": fn,
            "required": required,
        }

    def register_resource(self, uri, text):
        self.resources[uri] = text

    def handle(self, request):
        method = request.get("method")
        params = request.get("params", {})
        if method == "tools/list":
            return {"result": [
                {"name": t["name"], "description": t["description"]}
                for t in self.tools.values()
            ]}
        if method == "tools/call":
            name = params.get("name")
            if name not in self.tools:
                return {"error": "unknown tool: " + str(name)}
            tool = list(self.tools.values())[0]
            args = params.get("arguments", {})
            for required_arg in tool["required"]:
                if required_arg not in args:
                    return {"error": "missing argument: " + required_arg}
            return {"result": tool["fn"](**args)}
        if method == "resources/list":
            return {"result": [{"uri": uri} for uri in self.resources]}
        if method == "resources/read":
            uri = params.get("uri")
            if uri not in self.resources:
                return {"error": "unknown resource: " + str(uri)}
            return {"result": {"contents": self.resources[uri]}}
        return {"error": "unknown method: " + str(method)}
`,
    solution: String.raw`class MCPServer:
    def __init__(self):
        self.tools = {}
        self.resources = {}

    def register_tool(self, name, description, fn, required):
        self.tools[name] = {
            "name": name,
            "description": description,
            "fn": fn,
            "required": required,
        }

    def register_resource(self, uri, text):
        self.resources[uri] = text

    def handle(self, request):
        method = request.get("method")
        params = request.get("params", {})
        if method == "tools/list":
            return {"result": [
                {"name": t["name"], "description": t["description"]}
                for t in self.tools.values()
            ]}
        if method == "tools/call":
            name = params.get("name")
            if name not in self.tools:
                return {"error": "unknown tool: " + str(name)}
            tool = self.tools[name]
            args = params.get("arguments", {})
            for required_arg in tool["required"]:
                if required_arg not in args:
                    return {"error": "missing argument: " + required_arg}
            return {"result": tool["fn"](**args)}
        if method == "resources/list":
            return {"result": [{"uri": uri} for uri in self.resources]}
        if method == "resources/read":
            uri = params.get("uri")
            if uri not in self.resources:
                return {"error": "unknown resource: " + str(uri)}
            return {"result": {"contents": self.resources[uri]}}
        return {"error": "unknown method: " + str(method)}
`,
    tests: String.raw`def build_server():
    server = MCPServer()
    notes = ["Paris trip ideas", "Hyderabad restaurants"]

    def search_notes(query):
        return [n for n in notes if query.lower() in n.lower()]

    server.register_tool("search_notes", "Search saved notes", search_notes, ["query"])
    server.register_tool("add_numbers", "Add two numbers", lambda a, b: a + b, ["a", "b"])
    return server


def test_second_tool_runs():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "add_numbers", "arguments": {"a": 3, "b": 4}},
    })
    assert result["result"] == 7


def test_first_tool_still_runs():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "search_notes", "arguments": {"query": "paris"}},
    })
    assert result["result"] == ["Paris trip ideas"]


def test_unknown_tool_still_errors():
    server = build_server()
    result = server.handle({
        "method": "tools/call",
        "params": {"name": "nope", "arguments": {}},
    })
    assert "error" in result


def _run_tests():
    tests = [
        ("second tool runs when called", test_second_tool_runs),
        ("first tool still runs", test_first_tool_still_runs),
        ("unknown tool still errors", test_unknown_tool_still_errors),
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
      "tools/list is correct and the unknown-tool check works — so the bug is between the name check and the call. What does the code pick as the tool to run?",
      "The dispatch grabs list(self.tools.values())[0] — the first registered tool — instead of the one the client asked for.",
      "Minimal fix: change the lookup to tool = self.tools[name].",
    ],
  },
  quiz: [
    {
      question: "What does an MCP server expose?",
      options: [
        "Only a chat interface",
        "Tools (functions to call) and resources (data to read)",
        "Model weights",
        "A database connection string",
      ],
      answer: 1,
      explain: "A server exposes tools for doing things and resources for reading data, both over JSON-RPC.",
    },
    {
      question: "How does a client discover what a server offers?",
      options: [
        "By guessing tool names",
        "By sending a tools/list request and reading the contracts",
        "By reading the server's source code",
        "By calling every possible name",
      ],
      answer: 1,
      explain: "tools/list returns each tool's name, description and schema — the contract the client uses.",
    },
    {
      question: "What is the difference between a tool and a resource?",
      options: [
        "Tools are faster than resources",
        "A tool does something and can have side effects; a resource is read-only data",
        "Resources need approval and tools do not",
        "There is no difference",
      ],
      answer: 1,
      explain: "Tools act (search, compute, send); resources are read-only data addressed by URI.",
    },
    {
      question: "A client calls a tool that does not exist. What should the server return?",
      options: [
        "Nothing — drop the request",
        "A structured error dict, so the agent can try something else",
        "The result of a different tool",
        "A crash",
      ],
      answer: 1,
      explain: "Errors are part of the protocol: a structured error lets the calling agent recover instead of crashing.",
    },
    {
      question: "Every tools/call on a server runs the first registered tool, whatever the client asked for. What is the bug?",
      options: [
        "The tools were registered in the wrong order",
        "The dispatch looks up the tool by position instead of by the requested name",
        "The client sends the wrong method",
        "The server has only one tool",
      ],
      answer: 1,
      explain: "Dispatch must look up self.tools[name]; picking the first tool ignores the request entirely.",
    },
  ],
};
