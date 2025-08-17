import axios from 'axios';
import crypto from 'crypto-js'
import qs from 'qs'

// Create cache for the access token
let accessTokenCache = {
    sp: { token: null, expiresAt: 0 },
    ads: { token: null, expiresAt: 0 }
};

let cachedProfileId = null;


export async function getAccessToken(apiType = 'sp') {
    const now = Date.now();

    // Return cached token if still valid
    if (accessTokenCache[apiType].token && accessTokenCache[apiType].expiresAt > now) {
        return accessTokenCache[apiType].token;
    }

    try {
        let clientId, clientSecret, refreshToken;

        if (apiType === 'sp') {
            clientId = process.env.SP_API_CLIENT_ID;
            clientSecret = process.env.SP_API_CLIENT_SECRET;
            refreshToken = process.env.SP_API_REFRESH_TOKEN;
        } else if (apiType === 'ads') {
            clientId = process.env.ADS_API_CLIENT_ID;
            clientSecret = process.env.ADS_API_CLIENT_SECRET;
            refreshToken = process.env.ADS_API_REFRESH_TOKEN;
        } else {
            throw new Error('Unknown API type: ' + apiType);
        }

        const tokenUrl = 'https://api.amazon.com/auth/o2/token';
        const data = qs.stringify({
            grant_type: 'refresh_token',
            client_id: clientId,
            client_secret: clientSecret,
            refresh_token: refreshToken
        });

        const response = await axios.post(tokenUrl, data, {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });

        accessTokenCache[apiType] = {
            token: response.data.access_token,
            expiresAt: now + (response.data.expires_in * 1000) - 60000 // buffer 60s
        };

        return accessTokenCache[apiType].token;
    } catch (error) {
        console.error('Error getting access token:', error.response?.data || error.message);
        throw new Error(`Failed to authenticate with Amazon ${apiType.toUpperCase()} API`);
    }
}

export function generateAWSSignature(
    method,
    path,
    payload = '',
    queryParams = {}
) {
    const region = process.env.SP_API_REGION || 'us-east-1';
    const service = 'execute-api';
    const host = `sellingpartnerapi-${region}.amazon.com`;
    const datetime = new Date().toISOString().replace(/[:-]|\.\d{3}/g, '');
    const date = datetime.substring(0, 8);

    // Create canonical request
    const canonicalUri = path;

    // Sort and encode query parameters
    const canonicalQueryString = Object.keys(queryParams)
        .sort()
        .map(key => {
            return `${encodeURIComponent(key)}=${encodeURIComponent(queryParams[key])}`;
        })
        .join('&');

    // Create canonical headers
    const canonicalHeaders =
        `host:${host}\n` +
        `x-amz-date:${datetime}\n`;

    const signedHeaders = 'host;x-amz-date';

    // Create payload hash
    const payloadHash = crypto.SHA256(payload).toString();

    // Combine elements to create canonical request
    const canonicalRequest =
        `${method}\n` +
        `${canonicalUri}\n` +
        `${canonicalQueryString}\n` +
        `${canonicalHeaders}\n` +
        `${signedHeaders}\n` +
        `${payloadHash}`;

    // Create string to sign
    const algorithm = 'AWS4-HMAC-SHA256';
    const credentialScope = `${date}/${region}/${service}/aws4_request`;
    const stringToSign =
        `${algorithm}\n` +
        `${datetime}\n` +
        `${credentialScope}\n` +
        `${crypto.SHA256(canonicalRequest).toString()}`;

    // Calculate signature
    const kDate = crypto.HmacSHA256(date, `AWS4${process.env.SP_API_AWS_SECRET_KEY}`);
    const kRegion = crypto.HmacSHA256(region, kDate);
    const kService = crypto.HmacSHA256(service, kRegion);
    const kSigning = crypto.HmacSHA256('aws4_request', kService);
    const signature = crypto.HmacSHA256(stringToSign, kSigning).toString();

    // Create authorization header
    const authorizationHeader =
        `${algorithm} ` +
        `Credential=${process.env.SP_API_AWS_ACCESS_KEY}/${credentialScope}, ` +
        `SignedHeaders=${signedHeaders}, ` +
        `Signature=${signature}`;

    return {
        'x-amz-date': datetime,
        'Authorization': authorizationHeader
    };
}

export async function makeSpApiRequest(
    method,
    path,
    data = null,
    queryParams = {}
) {
    try {
        const accessToken = await getAccessToken();
        const region = process.env.SP_API_REGION || 'na';
        const url = `https://sellingpartnerapi-${region}.amazon.com${path}`;

        // For GET, payload is empty string (nobody)
        const payload = (method.toUpperCase() === 'GET' || !data) ? '' : JSON.stringify(data);

        const awsHeaders = generateAWSSignature(method, path, payload, queryParams);

        const response = await axios({
            method,
            url,
            params: queryParams,   // query string parameters
            data: (method.toUpperCase() === 'GET') ? undefined : data, // only send body for POST/PUT
            headers: {
                'x-amz-access-token': accessToken,
                'Content-Type': 'application/json',
                ...awsHeaders
            }
        });

        return response.data;
    } catch (error) {

        console.error("SP-API request failed:", error.message);
        throw new Error(`SP-API request failed: ${error.message}`);
    }
}

export async function makeAdsApiRequest(method, path, data = null, queryParams = {}) {
    try {
        const accessToken = await getAccessToken("ads"); // must be Ads API token
        const region = process.env.ADS_API_REGION || 'na';
        const url = getAdsBaseUrl(region) + path;
        const profileId = await getProfileId ()

        const response = await axios({
            method,
            url,
            params: queryParams,
            data: (method.toUpperCase() === 'GET') ? undefined : data,
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'Content-Type': 'application/json',
                'Amazon-Advertising-API-ClientId': process.env.ADS_API_CLIENT_ID,
                'Amazon-Advertising-API-Scope': profileId
            }
        });

        return response.data;
    }
    catch (error) {
        console.error("Ads API request failed:", error.response?.data || error.message);
        throw new Error(`Ads API request failed: ${error.message}`);
    }
}

function getAdsBaseUrl (ADS_API_REGION) {
    switch (ADS_API_REGION) {
        case 'na':
            return 'https://advertising-api.amazon.com';
        default:
            return `https://advertising-api-${ADS_API_REGION}.amazon.com`;

    }
}

export async function getProfileId() {
    if (cachedProfileId) return cachedProfileId;

    const accessToken = await getAccessToken("ads");
    const region = process.env.ADS_API_REGION || 'na';
    const url = getAdsBaseUrl(region) + '/v2/profiles';

    const response = await axios.get(url, {
        headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'Amazon-Advertising-API-ClientId': process.env.ADS_API_CLIENT_ID
        }
    });

    cachedProfileId = response.data[0].profileId; // pick first profile
    return cachedProfileId;
}

export function generateExperimentalAWSSignature(
    method,
    path,
    payload = '',
    queryParams = {}
) {
    const region = process.env.SP_API_REGION || 'us-east-1';
    const service = 'execute-api';
    const host = `sellingpartnerapi-${region}.amazon.com`;

    // Format datetime as AWS requires
    const now = new Date();
    const datetime = now.toISOString().replace(/[:-]|\.\d{3}/g, '').substring(0, 15) + 'Z';
    const date = datetime.substring(0, 8);

    const canonicalUri = path;

    const canonicalQueryString = Object.keys(queryParams)
        .sort()
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(queryParams[key])}`)
        .join('&');

    const canonicalHeaders = `host:${host}\n` + `x-amz-date:${datetime}\n`;
    const signedHeaders = 'host;x-amz-date';

    const payloadHash = crypto.SHA256(payload).toString(crypto.enc.Hex);

    const canonicalRequest = [
        method,
        canonicalUri,
        canonicalQueryString,
        canonicalHeaders,
        signedHeaders,
        payloadHash
    ].join('\n');

    const algorithm = 'AWS4-HMAC-SHA256';
    const credentialScope = `${date}/${region}/${service}/aws4_request`;
    const stringToSign = [
        algorithm,
        datetime,
        credentialScope,
        crypto.SHA256(canonicalRequest).toString(crypto.enc.Hex)
    ].join('\n');

    const kDate = crypto.HmacSHA256(date, `AWS4${process.env.SP_API_AWS_SECRET_KEY}`);
    const kRegion = crypto.HmacSHA256(region, kDate);
    const kService = crypto.HmacSHA256(service, kRegion);
    const kSigning = crypto.HmacSHA256('aws4_request', kService);
    const signature = crypto.HmacSHA256(stringToSign, kSigning).toString(crypto.enc.Hex);

    const authorizationHeader =
        `${algorithm} Credential=${process.env.SP_API_AWS_ACCESS_KEY}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;

    return {
        'x-amz-date': datetime,
        'Authorization': authorizationHeader
    };
}