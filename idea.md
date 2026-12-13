Problem: Dylan Asdale keeps personal paperwork (bills, IDs, warranties, insurance policies) scattered across local folders and physical drawers. For example, his car insurance policy renews Oct 2027 and his warranty papers for a laptop are in a kitchen drawer — when an AI assistant needs context about what he owns or when bills are due, he has to hunt through files manually instead of asking the assistant to read them.

Who: Dylan Asdale, registered nurse turned AI author and founder of Asdale Dynamics, LLC, plus any individual managing household paperwork locally.

Today: He opens file explorer or sorts through paper drawers to find a document, then copies text by hand into an AI chat. It hurts because it is slow, error-prone, and impossible for an AI assistant to do on his behalf without him pasting everything.

Alternatives: (1) Generic cloud document Q&A tools (e.g., Notion AI) require uploading files to a third party and cost monthly fees — lacks local-only, private, no-key operation. (2) A personal notes wiki or flat Markdown folder requires manually opening every file and grepping — lacks an MCP interface so AI assistants can read it directly.

Why this wins: A tiny local-first MCP server reads Markdown and JSON paperwork files from his own machine and exposes them as context to AI assistants — no uploads, no API keys, no subscription, works offline, and tests cover the file parsing.

VERDICT: BUILD
