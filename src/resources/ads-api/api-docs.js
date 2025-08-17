export const adsApiDocs = {
    overview: `# Amazon Ads API Overview

The Amazon Ads API is a REST-based API that allows advertisers and sellers to programmatically manage their campaigns, ad groups, product ads, keywords, budgets, portfolios, and reporting for Sponsored Products, Sponsored Brands, Sponsored Display, and DSP.

## Key Features

- Modern REST API with JSON payloads
- OAuth 2.0 authentication
- Supports Sponsored Products, Brands, Display, and DSP campaigns
- Reporting endpoints for campaign performance
- Manage budgets, portfolios, and targeting rules

## Main API Categories

- Sponsored Products (SP)
- Sponsored Brands (SB)
- Sponsored Display (SD)
- Amazon DSP
- Reports

For more information, visit the [Amazon Ads API documentation](https://advertising.amazon.com/API/docs/en-us/).`,

    authentication: `# Amazon Ads API Authentication

The Ads API uses OAuth 2.0 and client credentials for authentication.

## Required Credentials

- Client ID and Client Secret
- Refresh Token or Scope
- AWS Access Key and Secret Key for SP-API signed requests (if applicable)

## Access Token Flow

1. Use refresh token to get a temporary access token
2. Access token is valid for a limited time
3. Include access token in the 'Authorization' header
`,

    sponsoredProducts: `# Sponsored Products API

The Sponsored Products API lets you manage product ad campaigns, ad groups, product ads, keywords, and targeting.

## Key Endpoints

- Campaigns
  - GET /v2/sp/campaigns
  - GET /v2/sp/campaigns/{campaignId}
  - POST /v2/sp/campaigns
  - PUT /v2/sp/campaigns
  - DELETE /v2/sp/campaigns/{campaignId}
- Ad Groups
  - GET /v2/sp/adGroups
  - GET /v2/sp/adGroups/{adGroupId}
  - POST /v2/sp/adGroups
  - PUT /v2/sp/adGroups
  - DELETE /v2/sp/adGroups/{adGroupId}
- Product Ads
  - GET /v2/sp/productAds
  - POST /v2/sp/productAds
  - PUT /v2/sp/productAds
  - DELETE /v2/sp/productAds/{adId}
- Keywords & Negative Keywords
  - GET /v2/sp/keywords
  - POST /v2/sp/keywords
  - PUT /v2/sp/keywords
  - DELETE /v2/sp/keywords/{keywordId}
  - GET /v2/sp/negativeKeywords
  - POST /v2/sp/negativeKeywords
  - DELETE /v2/sp/negativeKeywords/{keywordId}

## Common Use Cases

- Create, update, and archive campaigns and ads
- Manage keyword bids and match types
- Apply negative keywords
- Organize campaigns into portfolios
- Retrieve campaign performance reports`,

    sponsoredBrands: `# Sponsored Brands API

The Sponsored Brands API lets you manage brand campaigns, creative ads, and targeting.

## Key Endpoints

- Campaigns
  - GET /v2/sb/campaigns
  - GET /v2/sb/campaigns/{campaignId}
  - POST /v2/sb/campaigns
  - PUT /v2/sb/campaigns
  - DELETE /v2/sb/campaigns/{campaignId}

## Common Use Cases

- Create and manage Sponsored Brands campaigns
- Track brand ad performance
- Adjust campaign state and daily budgets
- Target specific products or keywords`,

    sponsoredDisplay: `# Sponsored Display API

The Sponsored Display API lets you manage display campaigns and product targeting.

## Key Endpoints

- Campaigns
  - GET /v2/sd/campaigns
  - GET /v2/sd/campaigns/{campaignId}
  - POST /v2/sd/campaigns
  - PUT /v2/sd/campaigns
  - DELETE /v2/sd/campaigns/{campaignId}

## Common Use Cases

- Create and manage display campaigns
- Adjust targeting, state, and budgets
- Track performance and conversion metrics`,

    dsp: `# Amazon DSP API

The Amazon DSP API lets you programmatically manage DSP campaigns and creatives.

## Key Endpoints

- Campaigns
  - GET /v2/dsp/campaigns
  - GET /v2/dsp/campaigns/{campaignId}
  - POST /v2/dsp/campaigns
  - PUT /v2/dsp/campaigns
  - DELETE /v2/dsp/campaigns/{campaignId}

## Common Use Cases

- Create and manage DSP campaigns
- Adjust budgets, targeting, and campaign state
- Retrieve performance reports`,

    reports: `# Ads API Reporting

The Ads API provides reporting endpoints to retrieve performance data for campaigns, ad groups, ads, and keywords.

## Key Endpoints

- POST /v2/sp/campaigns/report - Request a new report
- GET /v2/report/{reportId} - Get report metadata
- GET /v2/reports/{reportId}/download - Download report CSV

## Common Report Types

- Campaign performance
- Ad group performance
- Product ad performance
- Keyword performance

## Reporting Process

1. Request a report for a campaign or ad group
2. Poll the report endpoint to check status
3. Download the report once processing is complete
`
};
