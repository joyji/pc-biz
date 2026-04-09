<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-13 17:43:44
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-13 18:27:08
 * @FilePath: /roface_vue/appframe/System/RedisManage/KeyDetailList.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  cacheKey: String
})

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

  _this.voList.setColumnTemplate('operate', (text, record, i) => {
    return (
        <a onClick={() => clickName(record)}>
          查看
        </a>
    )
  })
}

const clickName = (record) => {
  _this.$flexTabs.open(`缓存${record.key}`, 'System/RedisManage/RedisValueDetail', {key: record.key})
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
    title: langData.base.appframe.common.clearAllConfirmTitle,
    content: langData.base.appframe.common.clearAllConfirmContent,
    onOk: () => {
      _this.voList.invoke('clearAll', {key: props.cacheKey}).then((value) => {
        _this.$Message.success(langData.base.appframe.common.clearSuccess)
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

const render = () => {
  return (
      <DataTable
          dataFormId='system-KeyDetailList'
          formReady={formReady}
          params={{key: props.cacheKey}}
          selectionType='multiple'
      />
  )
}
</script>

<style lang='less'>
</style>
