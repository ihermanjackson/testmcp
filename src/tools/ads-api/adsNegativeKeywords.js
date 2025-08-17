// src/tools/ads-api/negativeKeywords.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsNegativeKeywordsTools = {
    // --- List Negative Keywords ---
    listNegativeKeywords: {
        schema: {
            campaignId: z.string().optional().describe("Filter negative keywords by campaign ID"),
            adGroupId: z.string().optional().describe("Filter negative keywords by ad group ID"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused, archived)"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of negative keywords to return")
        },
        handler: async ({ campaignId, adGroupId, stateFilter, startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { campaignId, adGroupId, stateFilter, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/negativeKeywords', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing negative keywords: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products negative keywords with optional filters and pagination"
    },

    // --- Get Negative Keyword ---
    getNegativeKeyword: {
        schema: {
            keywordId: z.string().describe("The negative keyword ID")
        },
        handler: async ({ keywordId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/negativeKeywords/${keywordId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving negative keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products negative keyword by ID"
    },

    // --- Create Negative Keyword (single) ---
    createNegativeKeyword: {
        schema: {
            campaignId: z.string().describe("Parent campaign ID"),
            adGroupId: z.string().describe("Parent ad group ID"),
            keywordText: z.string().describe("Negative keyword text"),
            matchType: z.enum(['negativeExact', 'negativePhrase']).describe("Match type"),
            state: z.enum(['enabled', 'paused']).describe("Negative keyword state")
        },
        handler: async (keywordData) => {
            try {
                const payload = [keywordData]; // wrap single keyword in array
                const data = await makeAdsApiRequest('POST', '/v2/sp/negativeKeywords', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating negative keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products negative keyword"
    },

    // --- Update Negative Keyword (single) ---
    updateNegativeKeyword: {
        schema: {
            keywordId: z.string().describe("The negative keyword ID"),
            state: z.enum(['enabled', 'paused']).optional().describe("Negative keyword state")
        },
        handler: async (keywordData) => {
            try {
                const payload = [keywordData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/negativeKeywords', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating negative keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products negative keyword"
    },

    // --- Archive Negative Keyword ---
    archiveNegativeKeyword: {
        schema: {
            keywordId: z.string().describe("The negative keyword ID to archive")
        },
        handler: async ({ keywordId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/negativeKeywords/${keywordId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving negative keyword: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products negative keyword"
    }
};
