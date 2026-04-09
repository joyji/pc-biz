<!--
 * @Author: xhan4
 * @Date: 2022-04-07 10:23:55
 * @LastEditTime: 2022-04-07 10:47:30
 * @LastEditors: xhan4
 * @Description: fileUpload
-->
<template>
  <component :is="_renderFileUpload"/>
</template>
<script lang="jsx" setup>
const props = defineProps({
  setFileList: Function,
  _getFileList: Function
})
const state = reactive({
  show: false,
  fileList: [],
  space: []
})
const setFileList = (data) => {
  state.fileList = data
}

const close = (e) => {
  e.stopPropagation()
  state.show = false
  state.fileList = []
  props.setFileList([])
}

const open = () => {
  state.show = true
}

const _getFileList = () => {
  props._getFileList()
}

const _renderFileUpload = () => {
  return (
      <div className='file-upload'>
        {
          state.show
              ? <div style={{display: state.show ? 'block' : 'none'}}>
                <Collapse
                    class="fileCollapse"
                    defaultActiveKey={['1']}
                    showArrow={false}
                    expandIcon={({isActive}) =>
                        <div>
                          <Icon type={isActive ? 'minus' : 'fullscreen'}/>
                          <Icon type="Icon-Form-Add-Delete-Nomal" style={{margin: '0 5px'}}
                                onClick={(e) => {
                                  close(e)
                                }}
                          />
                        </div>
                    }
                    expandIconPosition='right'>
                  <Panel header="上传列表" key="1">
                    <List style={{height: '240px'}}
                          size="small"
                          bordered
                          dataSource={state.fileList}
                          renderItem={item => (
                              <FileListItem fileInfo={item} getFileList={_getFileList} fileList={state.fileList}
                                            setFileList={setFileList}/>
                          )}
                    />
                  </Panel>
                </Collapse>
              </div>
              : ''
        }
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
