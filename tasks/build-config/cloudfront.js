module.exports = {
    options: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
        distributionId: process.env.CLOUDFRONT_DIST_ID,
        invalidations: ["/*"],
    },
    prod: {},
};
