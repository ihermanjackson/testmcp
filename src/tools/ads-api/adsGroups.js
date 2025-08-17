// src/tools/ads-api/adGroups.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsAdGroupsTools = {
    // --- List Ad Groups ---
    listAdGroups: {
        schema: {
            campaignId: z.string().optional().describe("Filter ad groups by campaign ID"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused)"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of ad groups to return")
        },
        handler: async ({ campaignId, stateFilter, startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { campaignId, stateFilter, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/adGroups', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing ad groups: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products ad groups with optional filters and pagination"
    },

    // --- Get Ad Group ---
    getAdGroup: {
        schema: {
            adGroupId: z.string().describe("The ad group ID")
        },
        handler: async ({ adGroupId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/adGroups/${adGroupId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving ad group: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products ad group by ID"
    },

    // --- Create Ad Group (single) ---
    createAdGroup: {
        schema: {
            name: z.string().describe("Ad group name"),
            campaignId: z.string().describe("Parent campaign ID"),
            defaultBid: z.number().positive().describe("Default bid"),
            state: z.enum(['enabled', 'paused']).describe("Ad group state"),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Start date (YYYY-MM-DD)"),
            endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("End date (YYYY-MM-DD)")
        },
        handler: async (adGroupData) => {
            try {
                const payload = [adGroupData]; // wrap single object in array
                const data = await makeAdsApiRequest('POST', '/v2/sp/adGroups', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating ad group: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products ad group"
    },

    // --- Update Ad Group (single) ---
    updateAdGroup: {
        schema: {
            adGroupId: z.string().describe("The ad group ID"),
            name: z.string().optional().describe("Ad group name"),
            defaultBid: z.number().positive().optional().describe("Default bid"),
            state: z.enum(['enabled', 'paused']).optional().describe("Ad group state"),
            endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("End date (YYYY-MM-DD)")
        },
        handler: async (adGroupData) => {
            try {
                const payload = [adGroupData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/adGroups', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating ad group: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products ad group"
    },

    // --- Archive Ad Group ---
    archiveAdGroup: {
        schema: {
            adGroupId: z.string().describe("The ad group ID to archive")
        },
        handler: async ({ adGroupId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/adGroups/${adGroupId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving ad group: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products ad group"
    }
};
