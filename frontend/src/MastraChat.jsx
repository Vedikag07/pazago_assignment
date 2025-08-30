import React, { useState } from "react";

export default function MastraChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: input }]);
    setLoading(true);
    setInput("");

    try {
      const res = await fetch(
        "https://millions-screeching-vultur.mastra.cloud/api/agents/weatherAgent/stream",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-mastra-dev-playground": "true",
          },
          body: JSON.stringify({
            messages: [{ role: "user", content: input }],
            runId: "weatherAgent",
            maxRetries: 2,
            maxSteps: 5,
            temperature: 0.5,
            topP: 1,
            runtimeContext: {},
            threadId: 2,
            resourceId: "weatherAgent",
          }),
        }
      );

      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });

        // Parse Mastra structured stream into plain text
        const textMatches = chunk.match(/0:"(.*?)"/g);
        let chunkText = "";
        if (textMatches) {
          chunkText = textMatches.map(t => t.replace(/0:"|"/g, "")).join(" ");
        }

        assistantText += chunkText;

        // Update live UI
        setMessages((prev) => [
          ...prev.filter((m) => m.role !== "assistant-temp"),
          { role: "assistant-temp", text: assistantText },
        ]);
      }

      // Final assistant message
      setMessages((prev) => [
        ...prev.filter((m) => m.role !== "assistant-temp"),
        { role: "assistant", text: assistantText },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "⚠️ Error: " + err.message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="flex items-center justify-center "
      style={{ backgroundColor: "#fcf5c7", color: 'black' }}
    >
      <div className="flex flex-col items-center w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4 text-center w-full" style={{ color: "black" }}>
         Berkshire Analyst GPT
        </h1>

        {/* Chat Box */}
        <div
          className="w-full bg-black rounded-xl justify-center shadow-lg p-4 flex flex-col space-y-2 overflow-y-auto"
          style={{ height: "100%", width: "90%" }}
        >
          {messages.map((m, i) => (
            <div
              key={i}
              className={`p-2 rounded w-fit max-w-full text-black ${
                m.role === "user"
                  ? "bg-black-100 self-end"
                  : "bg-black-200 self-start"
              }`}
            >
              <strong>{m.role === "user" ? "You" : "Assistant"}:</strong>{" "}
              {m.text}
            </div>
          ))}
          {loading && <div className="italic text-black text-center">Streaming...</div>}
        </div>

        {/* Input Area */}
        <div className="flex mt-4 w-full justify-center">
            <div className="flex w-full max-w-md"></div>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 border border-gray-400 rounded-l-xl p-3 text-black"
            placeholder="Ask your question..."
            style={{ height: "48px" }}
          />
          <button
            onClick={sendMessage}
            className="bg-black text-white px-4 rounded-r-xl"
            style={{ height: "48px" }}
            disabled={loading}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
