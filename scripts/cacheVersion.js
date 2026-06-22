/* eslint-disable */
import { readFileSync, writeFileSync, writeFile } from 'fs';
const filePath = "./package.json";
const packageJson = JSON.parse(readFileSync(filePath).toString());
packageJson.buildDate = Date.now();
writeFileSync(filePath, JSON.stringify(packageJson, null, 2));
const jsonData = {
  buildDate: packageJson.buildDate
};
var jsonContent = JSON.stringify(jsonData);
writeFile('./public/meta.json', jsonContent, 'utf8', function (err) {
  if (err) {
    return;
  }
});
/* eslint-enable */
