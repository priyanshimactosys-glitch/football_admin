/* eslint-disable eqeqeq */
import { exec } from 'child_process';
import { promisify } from 'util';
import process from 'process';
import path, { join } from 'path';
import fs, { copyFile, chmodSync, existsSync } from 'fs';
import dotenv from 'dotenv';
import DomParser from 'dom-parser';


export const child_process = promisify(exec)
const _process = process;
export { _process as process };
const _path = path;
export { _path as path };
const _fs = fs;
export { _fs as fs };
export const copyFilePromise = promisify(copyFile);
export const chmodSyncPromise = promisify(chmodSync);
const _dotenv = dotenv;
export { _dotenv as dotenv };
const _DomParser = DomParser;
export { _DomParser as DomParser };

// Print `Message`
const Reset = "\x1b[0m"
const FgRed = "\x1b[31m"
const FgGreen = "\x1b[32m"
const FgCyan = "\x1b[36m"
const FgYellow = "\x1b[33m"

export const print = {
    info(msz) { console.log(FgCyan, msz, Reset) },
    warn(msz) { console.log(FgYellow, msz, Reset) },
    error(msz) { console.log(FgRed, msz, Reset) },
    success(msz) { console.log(FgGreen, msz, Reset) }
}

// Git `Methods`
const _exec = function (command) {
    return new Promise((resolve, reject) => {
        const process = exec(command);

        process.stdout.on('data', (data) => {
            console.log('stdout: ' + data.toString());
        });

        process.stderr.on('data', (data) => {
            console.log('stderr: ' + data.toString());
        });

        process.on('exit', (code) => {
            if (code == 0) {
                resolve(true);
            } else {
                reject(code);
                console.log('child process exited with code ' + code.toString());
            }
        });
    });

};
export { _exec as exec };

export function isGitSync(dir) {
    return existsSync(join(dir, '.git'))
}

export function branchName() {
    return new Promise((resolve, reject) => {
        child_process('git rev-parse --abbrev-ref HEAD', (err, stdout, stderr) => {
            if (err) {
                // handle your error
            }
            resolve(stdout.trim());
        });
    })
}

