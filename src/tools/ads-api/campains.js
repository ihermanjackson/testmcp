// src/tools/ads-api/campaigns.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsCampaignsTools = {
    listCampaigns: {
        schema: {
            stateFilter: z.string().optional().describe("Filter by campaign state (e.g., enabled, paused)"),
            campaignType: z.enum(['sponsoredProducts']).optional().describe("Campaign type"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of campaigns to return")
        },
        handler: async ({ stateFilter = "enabled,paused", campaignType = 'sponsoredProducts', startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { stateFilter, campaignType, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/campaigns', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing campaigns: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products campaigns with optional filters and pagination"
    },

    getCampaign: {
        schema: {
            campaignId: z.string().describe("The campaign ID")
        },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products campaign by ID"
    },

    createCampaign: {
        schema: {
            name: z.string().describe("Campaign name"),
            campaignType: z.enum(['sponsoredProducts']).describe("Campaign type"),
            targetingType: z.enum(['manual', 'auto']).describe("Targeting type"),
            state: z.enum(['enabled', 'paused']).describe("Campaign state"),
            dailyBudget: z.number().positive().describe("Daily budget"),
            startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Start date (YYYY-MM-DD)"),
            endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("End date (YYYY-MM-DD)"),
            bid: z.number().positive().describe("Default bid"),
            targeting: z.string()
                .optional()
                .describe(`Targeting rules as JSON array.
                    Example:
                    [
                      { "keyword": "shoes", "matchType": "exact", "bid": 1.2 },
                      { "keyword": "sneakers", "matchType": "broad", "bid": 1.0 }
                    ]`)
        },
        handler: async (campaignData) => {
            try {
                // Parse targeting JSON if provided
                if (campaignData.targeting) {
                    campaignData.targeting = JSON.parse(campaignData.targeting);
                }
                const payload = [campaignData];
                const data = await makeAdsApiRequest('POST', '/v2/sp/campaigns', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products campaign"
    },

    updateCampaign: {
        schema: {
            campaignId: z.string().describe("The campaign ID"),
            name: z.string().optional().describe("Campaign name"),
            state: z.enum(['enabled', 'paused']).optional().describe("Campaign state"),
            dailyBudget: z.number().positive().optional().describe("Daily budget"),
            endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("End date (YYYY-MM-DD)"),
            bid: z.number().positive().optional().describe("Default bid"),
            targeting: z.string()
                .optional()
                .describe(`Targeting rules as JSON array.
                    Example:
                    [
                      { "keyword": "shoes", "matchType": "exact", "bid": 1.2 },
                      { "keyword": "sneakers", "matchType": "broad", "bid": 1.0 }
                    ]`)
        },
        handler: async (campaignData) => {
            try {
                // Parse targeting JSON if provided
                if (campaignData.targeting) {
                    campaignData.targeting = JSON.parse(campaignData.targeting);
                }
                const payload = [campaignData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/campaigns', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products campaign"
    },

    archiveCampaign: {
        schema: {
            campaignId: z.string().describe("The campaign ID to archive")
        },
        handler: async ({ campaignId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/campaigns/${campaignId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving campaign: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products campaign"
    }
};
