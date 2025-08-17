// src/tools/ads-api/sponsored-brands.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsSponsoredBrandsTools = {
    // --- List SB Campaigns ---
    sbListCampaigns: {
        schema: {
            stateFilter: z.string().optional().describe("Filter by campaign state (enabled, paused)"),
            count: z.number().optional().describe("Number of campaigns to return")
        },
        handler: async ({ stateFilter = 'enabled,paused', count = 10 }) => {
            try {
                const data = await makeAdsApiRequest('GET', '/v2/sb/campaigns', null, { stateFilter, count });
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing SB campaigns: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Brands campaigns"
    },

    // --- Get SB Campaign ---
    sbGetCampaign: {
        schema: { campaignId: z.string().describe("The SB campaign ID") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sb/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving SB campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Get a specific Sponsored Brands campaign"
    },

    // --- Create SB Campaign ---
    sbCreateCampaign: {
        schema: {
            name: z.string().describe("Campaign name"),
            dailyBudget: z.number().positive().describe("Daily budget"),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Start date (YYYY-MM-DD)"),
            state: z.enum(['enabled','paused']).describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('POST', '/v2/sb/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating SB campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Create a new Sponsored Brands campaign"
    },

    // --- Update SB Campaign ---
    sbUpdateCampaign: {
        schema: {
            campaignId: z.string().describe("Campaign ID"),
            name: z.string().optional().describe("Campaign name"),
            dailyBudget: z.number().positive().optional().describe("Daily budget"),
            state: z.enum(['enabled','paused']).optional().describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('PUT', '/v2/sb/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating SB campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Update an existing Sponsored Brands campaign"
    },

    // --- Archive SB Campaign ---
    sbArchiveCampaign: {
        schema: { campaignId: z.string().describe("Campaign ID to archive") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sb/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving SB campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Brands campaign"
    }
};
