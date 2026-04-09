/*
 * @Author: jcma1
 * @Date: 2024-02-29 15:10:01
 * @LastEditTime: 2024-03-01 09:14:03
 * @LastEditors: jcma1
 * @Description:
 */
class IgnoreFolderPlugin {
    constructor(folderNames) {
        this.folderNames = [].concat(folderNames)
    }

    apply(compiler) {
        compiler.hooks.normalModuleFactory.tap("IgnoreFolderPlugin", (normalModuleFactory) => {
          normalModuleFactory.hooks.beforeResolve.tap(
            "IgnoreFolderPlugin",
            (resolveData) => {
              if (this.isInIgnoredFolder(resolveData.request)) {
                resolveData.request = false; // 忽略这个模块
              }
            }
          );
        });
    }
    isInIgnoredFolder(file) {
        return this.folderNames.some((folder) => file.includes(folder));
    }
  }
  
  module.exports = IgnoreFolderPlugin;