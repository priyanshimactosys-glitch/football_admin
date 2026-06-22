const dotenv = require("dotenv");
dotenv.config({ path: ".env" });
// dotenv.config({ path: "../../.env" }); //Set your .env file path

module.exports = function (grunt) {
    // Automatically loads all grunt-* packages in package.json
    require("load-grunt-tasks")(grunt);

    // Load task configurations from build-config folder
    const clean = require("./build-config/clean");
    const copy = require("./build-config/copy");
    const aws_s3 = require("./build-config/aws_s3");
    const cloudfront = require("./build-config/cloudfront");

    // Initialize all tasks
    grunt.initConfig({
        clean,
        copy,
        aws_s3,
        cloudfront,
    });

    // Register the React build task (custom task)
    require("./build-config/env-to-scss")(grunt);
    require("./build-config/firebaseConfig")(grunt);
    require("./build-config/build-react")(grunt);

    // Composite task: prebuild 
    grunt.registerTask("prebuild", [
        "clean",
        "firebase-to-env",
        "env-to-scss",
        "build:meta"
    ]);

    // Composite task: full deployment pipeline
    grunt.registerTask("deploy", [
        "clean",
        "firebase-to-env",
        "env-to-scss",
        "build:meta",
        "build:react",
        "aws_s3:delete_old",
        "aws_s3:production",
    ]);
};
