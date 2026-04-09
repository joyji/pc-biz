<template>
  <component :is="render"></component>
</template>
  
<script setup lang="jsx">
import { Sandpack } from 'sandpack-vue3';
import './style/index.less'
var code = sessionStorage && sessionStorage.getItem('codeSandBox') || '';
const state = reactive({
  vueCode: code,
});
const _this = getCurrentInstance().proxy;
const handleChange = (val, com) => {
  state.reactCode = val;
  // console.log(val,com)
}
const render = () => {
  return (
    <div className='code-sandbox-container'>
        <div className='code-sandbox-aceeditor'>
            <Sandpack
                template="vue3"
                theme={{
                  colors: {
                    accent: "rebeccapurple",
                  },
                  syntax: {
                    tag: "#006400",
                    string: "rgb(255, 165, 0)",
                    plain: "tomato",
                  },
                }}
                customSetup={{ 
                  dependencies: {
                    "ant-design-vue": "^4.1.0",
                  }
                }}
                files={{
                   '/public/index.html':`<!DOCTYPE html>
                      <html lang="en">
                        <head>
                          <meta charset="utf-8" />
                          <meta http-equiv="X-UA-Compatible" content="IE=edge" />
                          <meta name="viewport" content="width=device-width,initial-scale=1.0" />
                          <link rel="icon" href="<%= BASE_URL %>favicon.ico" />
                          <title>codesandbox</title>
                        </head>
                        <body>
                          <noscript>
                            <strong
                              >We're sorry but codesandbox doesn't work properly without JavaScript
                              enabled. Please enable it to continue.www</strong
                            >
                          </noscript>
                          <div id="app"></div>ee
                          <!-- built files will be auto injected -->
                        </body>
                      </html>
                      `,
                    '/src/main.js':  `
                    import { createApp } from 'vue';
                    const app =  createApp(App);
                    import App from './App.vue';
                    app.mount('#app');
                    `,
                    '/src/App.vue':state.vueCode,
                }}
              />
          </div>
      </div>
    )
  }
</script>