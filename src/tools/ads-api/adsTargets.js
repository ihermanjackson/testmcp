// src/tools/ads-api/targets.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsTargetsTools = {
    // --- List Targeting Clauses ---
    listTargets: {
        schema: {
            campaignId: z.string().optional().describe("Filter targeting clauses by campaign ID"),
            adGroupId: z.string().optional().describe("Filter targeting clauses by ad group ID"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused, archived)"),
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of targeting clauses to return")
        },
        handler: async ({ campaignId, adGroupId, stateFilter, startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { campaignId, adGroupId, stateFilter, startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/targets', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing targeting clauses: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products targeting clauses with optional filters and pagination"
    },

    // --- Get Targeting Clause ---
    getTarget: {
        schema: {
            targetId: z.string().describe("The targeting clause ID")
        },
        handler: async ({ targetId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/targets/${targetId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving targeting clause: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products targeting clause by ID"
    },

    // --- Create Targeting Clause (single) ---
    createTarget: {
        schema: {
            campaignId: z.string().describe("Parent campaign ID"),
            adGroupId: z.string().describe("Parent ad group ID"),
            expression: z.string().describe(`Targeting expression as JSON array.
            Example:
            [
              { "type": "asinCategorySameAs", "value": "B07XYZ1234" },
              { "type": "queryBroad", "value": "running shoes" }
            ]`),
            state: z.enum(['enabled', 'paused']).describe("Targeting clause state")
        },
        handler: async (targetData) => {
            try {
                // Parse JSON expression
                targetData.expression = JSON.parse(targetData.expression);
                const payload = [targetData];
                const data = await makeAdsApiRequest('POST', '/v2/sp/targets', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating targeting clause: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products targeting clause"
    },

    // --- Update Targeting Clause (single) ---
    updateTarget: {
        schema: {
            targetId: z.string().describe("The targeting clause ID"),
            expression: z.string().optional().describe(`Targeting expression as JSON array (optional for update).
            Example:
            [
              { "type": "asinCategorySameAs", "value": "B07XYZ1234" },
              { "type": "queryBroad", "value": "running shoes" }
            ]`),
            state: z.enum(['enabled', 'paused']).optional().describe("Targeting clause state")
        },
        handler: async (targetData) => {
            try {
                if (targetData.expression) {
                    targetData.expression = JSON.parse(targetData.expression);
                }
                const payload = [targetData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/targets', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating targeting clause: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products targeting clause"
    },

    // --- Archive Targeting Clause ---
    archiveTarget: {
        schema: {
            targetId: z.string().describe("The targeting clause ID to archive")
        },
        handler: async ({ targetId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/targets/${targetId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving targeting clause: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products targeting clause"
    }
};
