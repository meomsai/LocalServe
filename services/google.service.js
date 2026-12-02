
const {

    OAuth2Client

} = require("google-auth-library");

function getGoogleClient() {

    return new OAuth2Client({

        clientId: process.env.GOOGLE_CLIENT_ID,

        clientSecret: process.env.GOOGLE_CLIENT_SECRET,

        redirectUri: process.env.GOOGLE_REDIRECT_URI

    });

}

function isGoogleConfigured() {

    return Boolean(

        process.env.GOOGLE_CLIENT_ID &&

        process.env.GOOGLE_CLIENT_SECRET &&

        process.env.GOOGLE_REDIRECT_URI

    );

}

async function verifyGoogleIdentity(

    code,

    codeVerifier,

    expectedNonce

) {

    const client = getGoogleClient();

    const { tokens } = await client.getToken({

        code,

        codeVerifier

    });

    if (!tokens.id_token) {

        throw new Error("Missing Google ID token.");

    }

    const ticket = await client.verifyIdToken({

        idToken: tokens.id_token,

        audience: process.env.GOOGLE_CLIENT_ID

    });

    const profile = ticket.getPayload();

    if (

        !profile ||

        !profile.sub ||

        !profile.email ||

        profile.email_verified !== true ||

        profile.nonce !== expectedNonce

    ) {

        throw new Error("Invalid Google identity.");

    }

    return {

        googleId: profile.sub,

        email: profile.email.toLowerCase(),

        name: (profile.name || "Google User").slice(0, 80)

    };

}

module.exports = {

    getGoogleClient,

    isGoogleConfigured,

    verifyGoogleIdentity

};
