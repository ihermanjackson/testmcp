// src/tools/ads-api/sponsored-display.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsSponsoredDisplayTools = {
    // --- List SD Campaigns ---
    sdListCampaigns: {
        schema: {
            stateFilter: z.string().optional().describe("Filter by campaign state (enabled, paused)"),
            count: z.number().optional().describe("Number of campaigns to return")
        },
        handler: async ({ stateFilter = 'enabled,paused', count = 10 }) => {
            try {
                const data = await makeAdsApiRequest('GET', '/v2/sd/campaigns', null, { stateFilter, count });
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing SD campaigns: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Display campaigns"
    },

    // --- Get SD Campaign ---
    sdGetCampaign: {
        schema: { campaignId: z.string().describe("The SD campaign ID") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sd/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving SD campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Get a specific Sponsored Display campaign"
    },

    // --- Create SD Campaign ---
    sdCreateCampaign: {
        schema: {
            name: z.string().describe("Campaign name"),
            dailyBudget: z.number().positive().describe("Daily budget"),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Start date (YYYY-MM-DD)"),
            state: z.enum(['enabled','paused']).describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('POST', '/v2/sd/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating SD campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Create a new Sponsored Display campaign"
    },

    // --- Update SD Campaign ---
    sdUpdateCampaign: {
        schema: {
            campaignId: z.string().describe("Campaign ID"),
            name: z.string().optional().describe("Campaign name"),
            dailyBudget: z.number().positive().optional().describe("Daily budget"),
            state: z.enum(['enabled','paused']).optional().describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('PUT', '/v2/sd/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating SD campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Update an existing Sponsored Display campaign"
    },

    // --- Archive SD Campaign ---
    sdArchiveCampaign: {
        schema: { campaignId: z.string().describe("Campaign ID to archive") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sd/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving SD campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Display campaign"
    }
};
