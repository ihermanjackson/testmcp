// src/tools/ads-api/reports.js
import { z } from 'zod';
import { makeAdsApiRequest } from "../../libs/authentication.js";

export const adsReportsTools = {
    // --- Request a Report ---
    requestAdsReport: {
        schema: {
            recordType: z.enum(['campaigns', 'adGroups', 'productAds', 'keywords']).describe("Type of report to request"),
            stateFilter: z.string().optional().describe("Filter by state (enabled, paused, archived)"),
            campaignType: z.enum(['sponsoredProducts']).optional().describe("Campaign type filter"),
            segment: z.string().optional().describe("Segment to use (query, daily, etc.)"),
            reportDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Report date (YYYY-MM-DD)"),
            metrics: z.string().describe("Metrics to include in the report")
        },
        handler: async ({ recordType, stateFilter, campaignType, segment, reportDate, metrics }) => {
            try {
                const payload = {
                    recordType,
                    body: { stateFilter, campaignType, segment, reportDate, metrics }
                };
                const data = await makeAdsApiRequest('POST', '/v2/sp/campaigns/report', payload);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error requesting report: ${error.message}` }], isError: true };
            }
        },
        description: "Request a Sponsored Products report"
    },

    // --- Get Report Status ---
    getAdsReport: {
        schema: {
            reportId: z.string().describe("The report ID to check status")
        },
        handler: async ({ reportId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/report/${reportId}`);
                return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
            } catch (error) {
                return { content: [{ type: "text", text: `Error retrieving report status: ${error.message}` }], isError: true };
            }
        },
        description: "Get the status of a Sponsored Products report"
    },

    // --- Download Report ---
    downloadAdsReport: {
        schema: {
            reportId: z.string().describe("The report ID to download")
        },
        handler: async ({ reportId }) => {
            try {
                const data = await makeAdsApiRequest('GET', `/v2/reports/${reportId}/download`);
                return { content: [{ type: "text", text: data }] }; // Usually CSV or JSON string
            } catch (error) {
                return { content: [{ type: "text", text: `Error downloading report: ${error.message}` }], isError: true };
            }
        },
        description: "Download a completed Sponsored Products report"
    }
};
