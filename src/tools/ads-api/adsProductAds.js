// src/tools/ads-api/productAds.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsProductAdsTools = {
    // --- List Product Ads ---
    listProductAds: {
        schema: {
            campaignId: z.string().optional().describe("Filter product ads by campaign ID"),
            adGroupId: z.string().optional().describe("Filter product ads by ad group ID"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused, archived)"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of product ads to return")
        },
        handler: async ({ campaignId, adGroupId, stateFilter, startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { campaignId, adGroupId, stateFilter, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/productAds', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing product ads: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products product ads with optional filters and pagination"
    },

    // --- Get Product Ad ---
    getProductAd: {
        schema: {
            adId: z.string().describe("The product ad ID")
        },
        handler: async ({ adId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/productAds/${adId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving product ad: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products product ad by ID"
    },

    // --- Create Product Ad (single) ---
    createProductAd: {
        schema: {
            campaignId: z.string().describe("Parent campaign ID"),
            adGroupId: z.string().describe("Parent ad group ID"),
            sku: z.string().describe("SKU of the product to advertise"),
            state: z.enum(['enabled', 'paused']).describe("Product ad state"),
            asins: z.array(z.string()).optional().describe("List of ASINs (if applicable)"),
            cpcBid: z.number().positive().describe("Default CPC bid for this product ad")
        },
        handler: async (adData) => {
            try {
                const payload = [adData]; // wrap single object in array
                const data = await makeAdsApiRequest('POST', '/v2/sp/productAds', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating product ad: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products product ad"
    },

    // --- Update Product Ad (single) ---
    updateProductAd: {
        schema: {
            adId: z.string().describe("The product ad ID"),
            state: z.enum(['enabled', 'paused']).optional().describe("Product ad state"),
            cpcBid: z.number().positive().optional().describe("Default CPC bid for this product ad")
        },
        handler: async (adData) => {
            try {
                const payload = [adData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/productAds', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating product ad: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products product ad"
    },

    // --- Archive Product Ad ---
    archiveProductAd: {
        schema: {
            adId: z.string().describe("The product ad ID to archive")
        },
        handler: async ({ adId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/productAds/${adId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving product ad: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products product ad"
    }
};
