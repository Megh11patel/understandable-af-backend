export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { text, mode } = req.body;

  if (!text || !mode) {
    return res.status(400).json({ error: "Missing text or mode" });
  }

  let prompt = "";
  if (mode === "understandable") {
    prompt = `Rewrite the following text in very simple Gen-Z style, avoiding complex language:\n\n${text}`;
  } else if (mode === "shorten") {
    prompt = `Make the following text shorter, simpler, and Gen-Z friendly:\n\n${text}`;
  } else if (mode === "summary") {
    prompt = `Summarize the following text into an easy-to-read study note, keeping all key details:\n\n${text}`;
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "meta-llama/llama-3.3-70b-instruct",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    const output = data.choices?.[0]?.message?.content || "No response";

    return res.status(200).json({ output });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "API call failed" });
  }
}
