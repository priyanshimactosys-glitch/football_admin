const fs = require("fs");
const path = require("path");

module.exports = function (grunt) {
  grunt.registerTask("firebase-to-env", "Update .env with Firebase config", function () {
    const done = this.async();

    const configPath = path.resolve(__dirname, "..", "..", "firebase-config.js");
    const envPath = path.resolve(__dirname, "..", "..", ".env");

    // 1. Check if file exists
    if (!fs.existsSync(configPath)) {
      grunt.log.warn("⚠️ firebase-config.js not found. Skipping Firebase config update.");
      return done(); // Gracefully skip
    }

    // 2. Read and validate contents
    const content = fs.readFileSync(configPath, "utf8").trim();
    if (!content) {
      grunt.log.warn("⚠️ firebase-config.js is empty. Skipping Firebase config update.");
      return done(); // Gracefully skip
    }

    // 3. Try to extract the firebaseConfig block
    const configMatch = content.match(/const firebaseConfig\s*=\s*{([\s\S]*?)}/);

    if (!configMatch) {
      grunt.log.warn("⚠️ firebaseConfig object not found or malformed. Skipping update.");
      return done(); // Gracefully skip
    }

    const configBlock = configMatch[1];

    // 4. Map Firebase keys to .env keys
    const keyMap = {
      apiKey: "REACT_APP_APIKEY",
      authDomain: "REACT_APP_AUTHDOMAIN",
      databaseURL: "REACT_APP_DATABASEURL",
      projectId: "REACT_APP_PROJECTID",
      storageBucket: "REACT_APP_STORAGEBUCKET",
      messagingSenderId: "REACT_APP_MESSAGINGSENDERID",
      appId: "REACT_APP_APPID"
    };

    const newEnvVars = {};
    for (const [key, envKey] of Object.entries(keyMap)) {
      const regex = new RegExp(`${key}\\s*:\\s*["'](.*?)["']`, "i");
      const match = configBlock.match(regex);
      if (match) {
        newEnvVars[envKey] = match[1];
      } else {
        grunt.log.warn(`⚠️ Could not find key: ${key}`);
      }
    }

    // 5. Read existing .env file (if exists)
    let existingEnv = "";
    if (fs.existsSync(envPath)) {
      existingEnv = fs.readFileSync(envPath, "utf8");
    }

    const lines = existingEnv.split(/\r?\n/);
    const updatedLines = [];
    const handledKeys = new Set();

    // 6. Remove existing Firebase lines
    for (let line of lines) {
      const match = line.match(/^([A-Z0-9_]+)\s*=/);
      if (match && newEnvVars.hasOwnProperty(match[1])) {
        handledKeys.add(match[1]); // mark to re-add with new value
        continue; // skip this line
      }
      updatedLines.push(line);
    }

    // 7. Insert comment block and new Firebase config
    updatedLines.push("");
    for (const [key, value] of Object.entries(newEnvVars)) {
      updatedLines.push(`${key}="${value}"`);
    }

    // 8. Write back to .env file
    fs.writeFileSync(envPath, updatedLines.join("\n"));
    grunt.log.ok("✅ .env updated with Firebase config and comment block.");
    done();
  });
};