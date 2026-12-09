const http = require("node:http");

const PORT = process.env.PORT || 3002;

const products = [
    { id: 1, name: "Laptop", price: 50000 },
    { id: 2, name: "Keyboard", price: 1500 }
];

let requestCount = 0;
let errorCount = 0;

const server = http.createServer((req, res) => {

    if (req.url === "/metrics") {
        res.writeHead(200, {
            "Content-Type": "text/plain; version=0.0.4"
        });

        return res.end(
            `# HELP http_requests_total Total HTTP requests handled.\n` +
            `# TYPE http_requests_total counter\n` +
            `http_requests_total ${requestCount}\n` +
            `# HELP http_errors_total Total HTTP error responses handled.\n` +
            `# TYPE http_errors_total counter\n` +
            `http_errors_total ${errorCount}\n`
        );
    }

    requestCount++;

    res.setHeader("Content-Type", "application/json");

    if (req.url === "/health") {
        res.writeHead(200);
        return res.end(JSON.stringify({
            status: "healthy",
            service: "product-service"
        }));
    }

    if (req.url === "/products") {
        res.writeHead(200);
        return res.end(JSON.stringify(products));
    }

    errorCount++;
    res.writeHead(404);
    res.end(JSON.stringify({ message: "Not Found" }));
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Product Service running on port ${PORT}`);
});
