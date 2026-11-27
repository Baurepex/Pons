
const WebSocket = require("ws");
const http = require("http");

const PORT = process.env.PORT || 3000;

// Nur für dein eigenes Testlabor!
const TEST_PASSWORD = process.env.TEST_PASSWORD || "b8a97-e9f9b";

const server = http.createServer((req, res) => {
  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("WebSocket test server running");
});

const wss = new WebSocket.Server({ server });

wss.on("connection", (ws) => {
  console.log("Client verbunden");

  ws.on("message", (message) => {
    try {
      const request = JSON.parse(message.toString());

      if (request.name !== "verify_key") {
        ws.send(JSON.stringify({
          error: "Unknown request"
        }));
        return;
      }

      const key = request.data?.key;

      if (typeof key !== "string") {
        ws.send(JSON.stringify({
          error: "Invalid key"
        }));
        return;
      }

      const verified = key === TEST_PASSWORD;

      const response = {
        verified: verified ? "yes" : "no"
      };

      ws.send(JSON.stringify(response));

      console.log("Key überprüft:", verified ? "RICHTIG" : "FALSCH");

    } catch (error) {
      ws.send(JSON.stringify({
        error: "Invalid JSON"
      }));
    }
  });

  ws.on("close", () => {
    console.log("Client getrennt");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server läuft auf Port ${PORT}`);
});
