<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  boardKey: String,
  refresh: Function
})


const formReady = (voinfoInstance) => {
  _this.voInfo = voinfoInstance
}

const saveInfo = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.configuration.saveFailed)
    } else {
      const {refresh} = props
      refresh && refresh()
    }
    cb(err, values)
  })
}

const render = () => {
  return (
      <DetailInfo
          dataFormId="configuration-HomeBlockInfo"
          params={{boardKey: props.boardKey || ''}}
          formReady={formReady}
          labelWidth={100}
      />
  )
}

defineExpose({
  saveInfo
})
</script>

<style lang='less'>
</style>
