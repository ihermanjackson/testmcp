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
import {adsApiDocs} from "./resources/ads-api/api-docs.js";
import { adsAuthTools } from "./tools/ads-api/auth.js"

import {adsSponsoredBrandsTools} from "./tools/ads-api/adsSponsoredBrands.js";
import {adsCampaignsTools} from "./tools/ads-api/campains.js";
import {adsBudgetsTools} from "./tools/ads-api/adsBudgets.js";
import {adsDSPTools} from "./tools/ads-api/adsDSP.js";
import {adsAdGroupsTools} from "./tools/ads-api/adsGroups.js";
import {adsKeywordsTools} from "./tools/ads-api/adsKeywords.js";
import {adsNegativeKeywordsTools} from "./tools/ads-api/adsNegativeKeywords.js";
import {adsPortfoliosTools} from "./tools/ads-api/adsPortfolios.js";
import {adsProductAdsTools} from "./tools/ads-api/adsProductAds.js";
import {adsReportsTools} from "./tools/ads-api/adsReports.js";
import {adsSponsoredDisplayTools} from "./tools/ads-api/adsSponsoredDisplay.js";
import {adsTargetsTools} from "./tools/ads-api/adsTargets.js";

// Create an MCP server for Amazon SP-API & ADS-API
const server = new McpServer({
    name: "Amazon Selling Partner API & Advertising API",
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

server.resource(
    "ads_api_docs",
    new ResourceTemplate("amazon-ads-api://{category}", { list: undefined }),
    async (uri, { category }) => {
        if (!adsApiDocs[category]) {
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
                text: adsApiDocs[category]
            }]
        };
    }
);

// Register SP-API tools modules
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

// Register ADS-API tools modules
registerToolsFromModule(adsAuthTools);
registerToolsFromModule(adsCampaignsTools);
registerToolsFromModule(adsSponsoredBrandsTools);
registerToolsFromModule(adsBudgetsTools);
registerToolsFromModule(adsDSPTools);
registerToolsFromModule(adsKeywordsTools);
registerToolsFromModule(adsNegativeKeywordsTools);
registerToolsFromModule(adsAdGroupsTools);

registerToolsFromModule(adsPortfoliosTools);
registerToolsFromModule(adsProductAdsTools);
registerToolsFromModule(adsReportsTools);
registerToolsFromModule(adsSponsoredDisplayTools);
registerToolsFromModule(adsTargetsTools);

export { server };
