let expires = new Date();
expires.setUTCFullYear(expires.getFullYear() + 10);

const header_params = {
  Expires: expires,
  CacheControl: "max-age=315360000, no-transform, public",
  // ContentEncoding: "gzip",
  Metadata: {
    "content-encoding": 'gzip'
  }
};

module.exports = {
    options: {
        debug: false,
        accessKeyId: process.env.BUCKET_ACCESS_KEY,
        secretAccessKey: process.env.BUCKET_SECRET_KEY,
        region: process.env.BUCKET_REGION,
        uploadConcurrency: 5,
        differential: true,
        params: header_params,
        gzip: true,
    },

    delete_old: {
        options: {
            bucket: process.env.BUCKET,
            differential: false,
        },
        files: [
            {
                dest: "client-build/",
                action: "delete",
            },
        ],
    },

    production: {
        options: {
            bucket: process.env.BUCKET,
        },
        files: [
            {
                expand: true,
                cwd: "../build/",
                src: ["**"],
                dest: "client-build",
            },
        ],
    },
};
