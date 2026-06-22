const dotenv = require("dotenv");
const AWS = require("aws-sdk");

dotenv.config({ path: "../../.env" });

const expires = new Date();
expires.setUTCFullYear(expires.getUTCFullYear() + 10);

const header_params = {
  Expires: expires,
  CacheControl: "max-age=315360000, no-transform, public",
  Metadata: {
    "content-encoding": "gzip"
  }
};

module.exports = function (grunt) {

  // DigitalOcean Spaces endpoint
  const spacesEndpoint = new AWS.Endpoint(
    `${process.env.BUCKET}.${process.env.BUCKET_REGION}.digitaloceanspaces.com`
  );

  grunt.initConfig({
    aws_s3: {
      options: {
        accessKeyId: process.env.BUCKET_ACCESS_KEY,
        secretAccessKey: process.env.BUCKET_SECRET_KEY,

        bucket: process.env.BUCKET,

        endpoint: spacesEndpoint,
        sslEnabled: true,
        s3ForcePathStyle: false,
        signatureVersion: "v4",

        differential: true,
        gzip: true,
        debug: false,

        params: header_params
      },

      static: {
        files: [
          {
            expand: true,
            cwd: "../../static",
            src: ["**"],
            dest: "/static"
          },
          {
            expand: true,
            cwd: "../src/assets/i18n",
            src: ["**"],
            dest: "/assets/i18n"
          },
          {
            expand: true,
            cwd: "../src/assets/img",
            src: ["**"],
            dest: "/assets/img"
          },
          {
            expand: true,
            cwd: "../src/assets/img/badges",
            src: ["**"],
            dest: "/upload/badges"
          },
          {
            expand: true,
            cwd: "../src/assets/img/avatar",
            src: ["**"],
            dest: "/upload/profile/thumb"
          },
          {
            expand: true,
            cwd: "../src/assets/img/notification",
            src: ["**"],
            dest: "/upload/notification"
          },
          {
            expand: true,
            cwd: "../src/assets/img/avatar",
            src: ["**"],
            dest: "/upload/profile"
          },
          {
            expand: true,
            cwd: "../src/assets/img/",
            src: ["flag_default.webp"],
            dest: "/upload/flag"
          }
        ]
      }
    }
  });

  grunt.loadNpmTasks("grunt-aws-s3");
  grunt.registerTask("deploy", ["aws_s3:static"]);
};
