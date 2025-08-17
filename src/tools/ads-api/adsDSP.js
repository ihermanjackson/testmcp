// src/tools/ads-api/dsp.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsDSPTools = {
    // --- List DSP Campaigns ---
    dspListCampaigns: {
        schema: {
            stateFilter: z.string().optional().describe("Filter by campaign state (enabled, paused)"),
            count: z.number().optional().describe("Number of campaigns to return")
        },
        handler: async ({ stateFilter = 'enabled,paused', count = 10 }) => {
            try {
                const data = await makeAdsApiRequest('GET', '/v2/dsp/campaigns', null, { stateFilter, count });
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing DSP campaigns: ${error.message}` }], isError: true };
            }
        },
        description: "List Amazon DSP campaigns"
    },

    // --- Get DSP Campaign ---
    dspGetCampaign: {
        schema: { campaignId: z.string().describe("The DSP campaign ID") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/dsp/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving DSP campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Get a specific Amazon DSP campaign"
    },

    // --- Create DSP Campaign ---
    dspCreateCampaign: {
        schema: {
            name: z.string().describe("Campaign name"),
            dailyBudget: z.number().positive().describe("Daily budget"),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Start date (YYYY-MM-DD)"),
            state: z.enum(['enabled','paused']).describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('POST', '/v2/dsp/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating DSP campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Create a new Amazon DSP campaign"
    },

    // --- Update DSP Campaign ---
    dspUpdateCampaign: {
        schema: {
            campaignId: z.string().describe("Campaign ID"),
            name: z.string().optional().describe("Campaign name"),
            dailyBudget: z.number().positive().optional().describe("Daily budget"),
            state: z.enum(['enabled','paused']).optional().describe("Campaign state")
        },
        handler: async (campaignData) => {
            try {
                const data = await makeAdsApiRequest('PUT', '/v2/dsp/campaigns', [campaignData]);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating DSP campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Update an existing Amazon DSP campaign"
    },

    // --- Archive DSP Campaign ---
    dspArchiveCampaign: {
        schema: { campaignId: z.string().describe("Campaign ID to archive") },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/dsp/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving DSP campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Archive an Amazon DSP campaign"
    }
};
