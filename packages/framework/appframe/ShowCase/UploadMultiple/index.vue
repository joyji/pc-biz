<!--
 * @Author: xhan4
 * @Date: 2022-04-07 10:23:38
 * @LastEditTime: 2022-05-18 10:58:42
 * @LastEditors: xhan4
 * @Description: uploadmultiple
-->
<template>
  <component :is="_renderUploadMultiple"/>
</template>
<script lang="jsx" setup>
import {Menu, Upload} from 'ant-design-vue'
import FileUpload from './FileUpload'

const {SubMenu} = Menu
const {proxy} = getCurrentInstance()
const _this = proxy

const attrs = useAttrs()
const state = reactive({
  fileList: []
})

const setFileList = (fileList) => {
  state.fileList = fileList
}
const _renderUploadMultiple = () => {
  const props = {
    onRemove: file => {
      const index = state.fileList.indexOf(file)
      const newFileList = state.fileList.slice()
      newFileList.splice(index, 1)
      state.fileList = newFileList
    },
    beforeUpload: (file, fileList) => {
      state.fileList = [...state.fileList, ...fileList]
      _this.instance.open()
      _this.instance.setFileList([...state.fileList, ...fileList])
      return false
    },
    showUploadList: false
  }
  return (
      <div>
        <span>上传demo</span>
        <span>上传文件夹和上传文件需分开</span>
        <Menu style={{width: '200px'}} mode='inline'>
          <SubMenu title='上传'>
            <Menu.Item>
              <Upload {...props} {...attrs} multiple={true}>上传文件</Upload>
            </Menu.Item>
            <Menu.Item>
              <Upload {...props} {...attrs} multiple={true} directory={true}>上传文件夹</Upload>
            </Menu.Item>
          </SubMenu>

        </Menu>
        {/* 上传页面 */}
        <FileUpload ref={instance => _this.instance = instance} close={close} setFileList={setFileList}/>
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
