```
/Users/juan.rosales/Desktop/juan/worker/node_modules/puppeteer-core/lib/cjs/puppeteer/common/ExecutionContext.js:229
throw new Error('Evaluation failed: ' + (0, util_js_1.getExceptionMessage)(exceptionDetails));
^

Error: Evaluation failed: TypeError: Cannot read properties of undefined (reading 'default')
at pptr://puppeteer_evaluation_script:5:95
at ExecutionContext._ExecutionContext_evaluate (/Users/juan.rosales/Desktop/juan/worker/node_modules/puppeteer-core/lib/cjs/puppeteer/common/ExecutionContext.js:229:15)

solution:

whatsapp-web.js : "^1.24.0"

npm install github:pedroslopez/whatsapp-web.js#webpack-exodus
```

Ref : https://github.com/pedroslopez/whatsapp-web.js/issues/3039