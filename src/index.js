#!/usr/bin/env node
import { server } from "./server.js";
import express from 'express';
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import 'dotenv/config';
const app = express()

app.use(express.json())

app.post("/mcp", async (req, res) => {
    try {
        const transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined
        })

        res.on("close", () => {
            console.log("Request closed")
            transport.close()
            server.close()
        })

        await server.connect(transport);

        await transport.handleRequest(req, res, req.body)
    }
    catch (error) {
        console.error("Error handling MCP request: ", error)
        if (! res.headersSent) {
            res.status(500).json({
                jsonrpc: "2.0",
                error: {
                    code: 32603,
                    message: "Internal server error"
                },
                id: null,
            })
        }
    }
})

const port = process.env.PORT || 3000
app.listen(port, () => {
    console.log(`MPC stateless streamable http server listening on port ${port}`)
})