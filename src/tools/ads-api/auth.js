import {getAccessToken} from "../../libs/authentication.js";

export const adsAuthTools = {
    getAdsAccessToken: {
        schema: {},
        handler: async () => {
            try {
                const token = await getAccessToken('ads');
                return {
                    content: [{
                        type: "text",
                        text: `Access token retrieved successfully. Token: ${token.substring(0, 10)}...`
                    }]
                };
            } catch (error) {
                return {
                    content: [{ type: "text", text: `Error retrieving access token: ${error.message}` }],
                    isError: true
                };
            }
        },
        description: "Get an access token for Amazon ADS-API"
    },

    checkAdsCredentials: {
        schema: {},
        handler: async () => {
            try {
                await getAccessToken('ads');
                return {
                    content: [{ type: "text", text: "Credentials are valid and working correctly." }]
                };
            } catch (error) {
                return {
                    content: [{ type: "text", text: `Credentials check failed: ${error.message}` }],
                    isError: true
                };
            }
        },
        description: "Check if the ADS-API credentials are valid"
    }
};