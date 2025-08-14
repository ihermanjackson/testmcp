import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { authTools } from './tools/sp-api/auth.js';
import {catalogTools} from "./tools/sp-api/catalog.js";
import {inventoryTools} from "./tools/sp-api/inventory.js";
import {ordersTools} from "./tools/sp-api/orders.js";
import {reportsTools} from "./tools/sp-api/reports.js";
import {feedsTools} from "./tools/sp-api/feeds.js";
import {financeTools} from "./tools/sp-api/finance.js";
import {notificationsTools} from "./tools/sp-api/notifications.js";
import {sellerTools} from "./tools/sp-api/seller.js";
import {fbaTools} from "./tools/sp-api/fba.js";
import {productPricingTools} from "./tools/sp-api/product-pricing.js";
import {listingsTools} from "./tools/sp-api/listings.js";
import {apiDocs} from "./resources/sp-api/api-docs.js";

// Create an MCP server for Amazon SP-API
const server = new McpServer({
    name: "Amazon Selling Partner API",
    version: "1.0.0",
    description: "MCP Server for interacting with Amazon Selling Partner API"
});

// Register all tools
const registerToolsFromModule = (toolsModule) => {
    Object.entries(toolsModule).forEach(([name, toolConfig]) => {
        server.tool(
            name,
            toolConfig.schema,
            toolConfig.handler,
            { description: toolConfig.description }
        );
    });
};

// Register API documentation resources
server.resource(
    "api_docs",
    new ResourceTemplate("amazon-sp-api://{category}", { list: undefined }),
    async (uri, { category }) => {
        if (!apiDocs[category]) {
            return {
                contents: [{
                    uri: uri.href,
                    text: `Documentation for category '${category}' not found. Available categories: ${Object.keys(apiDocs).join(', ')}`
                }]
            };
        }

        return {
            contents: [{
                uri: uri.href,
                text: apiDocs[category]
            }]
        };
    }
);

// Register all tool modules
registerToolsFromModule(authTools);
registerToolsFromModule(catalogTools);
registerToolsFromModule(inventoryTools);
registerToolsFromModule(ordersTools);
registerToolsFromModule(reportsTools);
registerToolsFromModule(feedsTools);
registerToolsFromModule(financeTools);
registerToolsFromModule(notificationsTools);
registerToolsFromModule(sellerTools);
registerToolsFromModule(fbaTools);
registerToolsFromModule(productPricingTools);
registerToolsFromModule(listingsTools);


export { server };
