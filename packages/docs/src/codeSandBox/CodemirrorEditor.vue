<template>
    <Codemirror
         v-model:value="props.code"
         :options="cmOptions"
         border
         placeholder="test placeholder"
         :height="props.height"
         :width="props.width"
         @blur="onBlur"
         @change="props.onChange"
     />
   </template>
   
   <script setup lang="jsx">
   import Codemirror from "codemirror-editor-vue3";
   // plugin-style
  //  import "codemirror-editor-vue3/dist/style.css";
   // language
   import "codemirror/mode/nginx/nginx.js"
   import 'codemirror/mode/vue/vue.js'
   import 'codemirror/mode/javascript/javascript.js'
   import 'codemirror/mode/css/css.js'
   import 'codemirror/mode/xml/xml.js'
   import 'codemirror/mode/swift/swift.js'
   import 'codemirror/mode/vue/vue.js'
   // theme
   // import "codemirror/theme/juejin.css"
   import 'codemirror/theme/idea.css'
   const props= defineProps({
      code:{
        default:'',
        type:String
      },
      theme:{
        default:'default',
        type:String
      },
      width:{
        default:900,
        type:Number
      },
      height:{
        default:200,
        type:Number
      },
      readOnly:{
        default:false,
        type:String
      },
      lineNumbers:{
        default:true,
        type:Boolean
      },
      onChange:Function
   })
   const cmOptions = {
     mode: "text/javascript", // 语言模式
     // theme: props.theme, // 主题
     theme:"idea", // 主题
     lineNumbers: props.lineNumbers, // 显示行号
     smartIndent: true, // 智能缩进
     indentUnit: 4, //  智能缩进单位为4个空格长度
     foldGutter: true, // 启用行槽中的代码折叠
     matchBrackets: true,
     autoCloseBrackets: true,
     styleActiveLine: true, // 显示选中行的样式
     readOnly: props.readOnly,
   }
   
   const onBlur = (option) => {
   //   emit("update:value", option.getValue())
   }
   </script>