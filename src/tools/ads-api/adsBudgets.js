// src/tools/ads-api/budgets.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsBudgetsTools = {
    // --- List Budgets ---
    listBudgets: {
        schema: {
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of budgets to return")
        },
        handler: async ({ startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/budgets', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing budgets: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products budgets with pagination"
    },

    // --- Get Budget ---
    getBudget: {
        schema: {
            budgetId: z.string().describe("The budget ID")
        },
        handler: async ({ budgetId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/budgets/${budgetId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving budget: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products budget by ID"
    },

    // --- Create Budget (single) ---
    createBudget: {
        schema: {
            name: z.string().describe("Budget name"),
            amount: z.number().positive().describe("Budget amount"),
            period: z.enum(['daily', 'lifetime']).describe("Budget period"),
            state: z.enum(['enabled', 'paused']).optional().describe("Budget state")
        },
        handler: async (budgetData) => {
            try {
                const payload = [budgetData];
                const data = await makeAdsApiRequest('POST', '/v2/sp/budgets', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating budget: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products budget"
    },

    // --- Update Budget (single) ---
    updateBudget: {
        schema: {
            budgetId: z.string().describe("The budget ID"),
            amount: z.number().positive().optional().describe("Budget amount"),
            state: z.enum(['enabled', 'paused']).optional().describe("Budget state")
        },
        handler: async (budgetData) => {
            try {
                const payload = [budgetData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/budgets', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating budget: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products budget"
    },

    // --- Archive Budget ---
    archiveBudget: {
        schema: {
            budgetId: z.string().describe("The budget ID to archive")
        },
        handler: async ({ budgetId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/budgets/${budgetId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving budget: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products budget"
    }
};
