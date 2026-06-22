module.exports = function (grunt) {
    const fs = require('fs');
    const path = require('path');
    const process = require("process");
    const { spawn } = require('child_process');

    // Task: Add buildDate to package.json and write meta.json
    grunt.registerTask('build-meta', 'Add build date to package.json and generate meta.json', function () {
        const done = this.async();
        const parentDir = path.resolve(process.cwd(), '..');
        const packageJsonPath = path.resolve(parentDir, 'package.json');
        const publicMetaPath = path.resolve(parentDir, 'public/meta.json');

        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
        const buildDate = Date.now();
        packageJson.buildDate = buildDate;

        fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));

        const meta = { buildDate };
        const metaContent = JSON.stringify(meta, null, 2);

        fs.writeFileSync(publicMetaPath, metaContent);
        grunt.log.writeln('Generated meta.json with build date!');
        done();
    });

    // Task: Build the React app
    grunt.registerTask('build-react', 'Build React App', function () {
        const done = this.async();
        grunt.log.writeln("📦 Starting React build...");
        const build = spawn("npm", ["run", "build:script"], {
            cwd: "..", // Adjust this if your React project is in a different folder
            stdio: "inherit",
            shell: true,
        });

        build.on("close", (code) => {
            if (code !== 0) {
                grunt.log.error(`❌ React build failed with exit code ${code}`);
                return done(false);
            }
            grunt.log.ok("✅ React build completed successfully.");
            done();
        });
    });

    // Namespaced versions for use in composite tasks like deploy
    grunt.registerTask('build:meta', ['build-meta']);
    grunt.registerTask('build:react', ['build-react']);
};
