<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-13 17:42:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-13 18:24:56
 * @FilePath: /roface_vue/appframe/System/RedisManage/RedisManageList.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import KeyDetailList from './KeyDetailList'


let _this  = getCurrentInstance().proxy
const attrs = useAttrs()

const cacheKey = ref('')
const paramTabDisplayType = ref('none')

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    {
      type: 'primary',
      name: langData.base.appframe.common.clear,
      icon: 'Icon-RichTextBox-ClearFormatting-Nomal1',
      onClick: clear,
      selectBind: true
    },
    {
      type: 'primary',
      name: langData.base.appframe.common.clearAll,
      onClick: clearAll
    }
  ])
}

const clear = () => {
  const rows = _this.voList.getSelectedRows()
  _this.voList.invoke('clear', {...rows}).then((value) => {
    _this.$Message.success(langData.base.appframe.common.clearSuccess)
    _this.voList.refresh()
  }).catch((error) => {
    _this.$Modal.error({
      title: langData.base.appframe.common.clearFailed,
      content: error.message
    })
  })
}

const clearAll = () => {
  _this.$Modal.confirm({
    title: langData.base.appframe.common.clearAllCacheConfirmTitle,
    content: langData.base.appframe.common.clearAllCacheConfirmContent,
    onOk: () => {
      _this.voList.invoke('clearAll').then((value) => {
        _this.$Message.success(langData.base.appframe.common.clearedAllCache)
        _this.voList.refresh()
      }).catch((error) => {
        _this.$Modal.error({
          title: langData.base.appframe.common.clearFailed,
          content: error.message
        })
      })
    }
  })
}

const selectRow = (key, rows) => {
  if (rows.length > 0) {
    cacheKey.value = rows[0].key
    paramTabDisplayType.value = ''
  }
}

const render = () => {
  return (
      <Row gutter="12">
        <Col span="12">
          <DataTable
              dataFormId="system-RedisManageList"
              formReady={formReady}
              onSelectRow={selectRow}
          />
        </Col>
        <Col span="12">
          <div style={{display: paramTabDisplayType.value}}>
            <KeyDetailList {...attrs} cacheKey={cacheKey.value}/>
          </div>
        </Col>
      </Row>
  )
}
</script>

<style lang="less">
</style>
