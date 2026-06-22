/* eslint-disable eqeqeq */
const DomParser = require('dom-parser');
const {
    process,
    path,
    fs,
    dotenv,
} = require('./utilities.js')

const  
    current_directory = process.cwd(),
    app_directory = path.resolve( "../" ),
    env_file = path.join(current_directory+'/.env'),
    app_index = path.join(app_directory+'/app/index.html')

dotenv.config({ path: env_file })
if(process.env.REACT_APP_GTM_ID != '') {
    const head_script = `<script id="HeadScript">
        (function (w, d, s, l, i) {
            w[l] = w[l] || []; w[l].push({
                'gtm.start':
                    new Date().getTime(), event: 'gtm.js'
            }); var f = d.getElementsByTagName(s)[0],
                j = d.createElement(s), dl = l != 'dataLayer' ? '&l=' + l : ''; j.async = true; j.src =
                    'https://www.googletagmanager.com/gtm.js?id=' + i + dl; f.parentNode.insertBefore(j, f);
        })(window, document, 'script', 'dataLayer', '${process.env.REACT_APP_GTM_ID}');
    </script>`
    
    const body_script = `<noscript id="BodyScript"><iframe src="https://www.googletagmanager.com/ns.html?id=${process.env.REACT_APP_GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
    fs.readFile(app_index, 'utf8', function (err, data) {
        if (err) {
            return console.log(err);
        }
        if(data.search(/<meta head_script \/>/g) == -1) {
            var parser = new DomParser();
            var dom = parser.parseFromString(data);
            let _hs = dom.getElementById("HeadScript").innerHTML
            let _bs = dom.getElementById("BodyScript").innerHTML
            let _imgOnClick = dom.getElementById("apkLink").getAttribute('onclick')
            let result = data.replace(_hs, '').replace('<script id="HeadScript"></script>', head_script);
            result = result.replace(_bs, '').replace('<noscript id="BodyScript"></noscript>', body_script);
            result = result.replace(_imgOnClick, `myFunction('${process.env.REACT_APK_PATH}')`);
            fs.writeFile(app_index, result, 'utf8', function (err) {
                if (err) return console.log(err);
            });
        } else {
            let result = data.replace(/<meta head_script \/>/g, head_script);
                result = result.replace(/<body_script><\/body_script>/g, body_script);
                result = result.replace(/REACT_APK_PATH/g, process.env.REACT_APK_PATH);
            fs.writeFile(app_index, result, 'utf8', function (err) {
                if (err) return console.log(err);
            });
        }
    });
}