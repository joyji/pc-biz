# Amix 前端框架 vscode 扩展 amix-extension 

文档地址：https://code.visualstudio.com/api

* 初始化插件项目
 ```bash
 // 安装官方cli工具
$ npm install -g yo generator-code

// 生成项目脚手架
$ yo code
// 然后根据提示进行
 ```

* 打包命令
```bash
$ npm i -g vsce
$ vsce package
```

"postinstall": "node ./node_modules/vscode/bin/install"

# TODO 

* 右键新增文件、代码片段

* 代码补全 
  如add提示addButton、addColumn，Tab键自动补全完整

* 组件属性提示
  如在DataTable中输入data，提示formReady，Tab键自动补全完整
