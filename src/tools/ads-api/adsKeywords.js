// src/tools/ads-api/keywords.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsKeywordsTools = {
    // --- List Keywords ---
    listKeywords: {
        schema: {
            campaignId: z.string().optional().describe("Filter keywords by campaign ID"),
            adGroupId: z.string().optional().describe("Filter keywords by ad group ID"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused, archived)"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of keywords to return")
        },
        handler: async ({ campaignId, adGroupId, stateFilter, startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { campaignId, adGroupId, stateFilter, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/keywords', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing keywords: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products keywords with optional filters and pagination"
    },

    // --- Get Keyword ---
    getKeyword: {
        schema: {
            keywordId: z.string().describe("The keyword ID")
        },
        handler: async ({ keywordId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/keywords/${keywordId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products keyword by ID"
    },

    // --- Create Keyword (single) ---
    createKeyword: {
        schema: {
            campaignId: z.string().describe("Parent campaign ID"),
            adGroupId: z.string().describe("Parent ad group ID"),
            keywordText: z.string().describe("Keyword text"),
            matchType: z.enum(['broad', 'phrase', 'exact']).describe("Keyword match type"),
            state: z.enum(['enabled', 'paused']).describe("Keyword state"),
            bid: z.number().positive().describe("Bid for the keyword")
        },
        handler: async (keywordData) => {
            try {
                const payload = [keywordData]; // wrap single keyword in array
                const data = await makeAdsApiRequest('POST', '/v2/sp/keywords', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products keyword"
    },

    // --- Update Keyword (single) ---
    updateKeyword: {
        schema: {
            keywordId: z.string().describe("The keyword ID"),
            state: z.enum(['enabled', 'paused']).optional().describe("Keyword state"),
            bid: z.number().positive().optional().describe("Bid for the keyword")
        },
        handler: async (keywordData) => {
            try {
                const payload = [keywordData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/keywords', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products keyword"
    },

    // --- Archive Keyword ---
    archiveKeyword: {
        schema: {
            keywordId: z.string().describe("The keyword ID to archive")
        },
        handler: async ({ keywordId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/keywords/${keywordId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products keyword"
    }
};
