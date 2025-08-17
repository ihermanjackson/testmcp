// src/tools/ads-api/portfolios.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsPortfoliosTools = {
    // --- List Portfolios ---
    listPortfolios: {
        schema: {
            startIndex: z.number().optional().describe("Pagination start index"),
            count: z.number().optional().describe("Number of portfolios to return")
        },
        handler: async ({ startIndex = 0, count = 10 }) => {
            try {
                const queryParams = { startIndex, count };
                const data = await makeAdsApiRequest('GET', '/v2/sp/portfolios', null, queryParams);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error listing portfolios: ${error.message}` }], isError: true };
            }
        },
        description: "List Sponsored Products portfolios with pagination"
    },

    // --- Get Portfolio ---
    getPortfolio: {
        schema: {
            portfolioId: z.string().describe("The portfolio ID")
        },
        handler: async ({ portfolioId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/sp/portfolios/${portfolioId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving portfolio: ${error.message}` }], isError: true };
            }
        },
        description: "Retrieve a specific Sponsored Products portfolio by ID"
    },

    // --- Create Portfolio (single) ---
    createPortfolio: {
        schema: {
            name: z.string().describe("Portfolio name"),
            state: z.enum(['enabled', 'paused']).optional().describe("Portfolio state"),
            budget: z.number().positive().optional().describe("Total budget for portfolio")
        },
        handler: async (portfolioData) => {
            try {
                const payload = [portfolioData];
                const data = await makeAdsApiRequest('POST', '/v2/sp/portfolios', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error creating portfolio: ${error.message}` }], isError: true };
            }
        },
        description: "Create a single Sponsored Products portfolio"
    },

    // --- Update Portfolio (single) ---
    updatePortfolio: {
        schema: {
            portfolioId: z.string().describe("The portfolio ID"),
            name: z.string().optional().describe("Portfolio name"),
            state: z.enum(['enabled', 'paused']).optional().describe("Portfolio state"),
            budget: z.number().positive().optional().describe("Total budget for portfolio")
        },
        handler: async (portfolioData) => {
            try {
                const payload = [portfolioData];
                const data = await makeAdsApiRequest('PUT', '/v2/sp/portfolios', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error updating portfolio: ${error.message}` }], isError: true };
            }
        },
        description: "Update a single Sponsored Products portfolio"
    },

    // --- Archive Portfolio ---
    archivePortfolio: {
        schema: {
            portfolioId: z.string().describe("The portfolio ID to archive")
        },
        handler: async ({ portfolioId }) => {
            try {
                const data = await makeAdsApiRequest('DELETE', `/v2/sp/portfolios/${portfolioId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error archiving portfolio: ${error.message}` }], isError: true };
            }
        },
        description: "Archive a Sponsored Products portfolio"
    }
};
