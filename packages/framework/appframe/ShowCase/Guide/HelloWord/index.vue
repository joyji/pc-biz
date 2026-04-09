<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2022-05-13 14:27:35
 * @LastEditors: xhan4
 * @Description:你好
-->
<template>
    <component :is="renderHelloWord"/>
</template>
<script setup lang="jsx">


import { useAppStore } from '@/stores/app';
import { EmebedButton, Collapse, openModal, Divider } from "@amix/components"
const { _prefix, commentUploadFile, surface } = inject('GLOBAL_CONFIG', {})

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  param: Object
})
const store = useAppStore()

onMounted(() => {
  let id = _this.$param?.__id
  store.setTabLeave(id,() => {
    return true
  })
})

const func1 = (text) => {
  // Notify.info({
  //   message: 'hello'
  // })
  openModal(<Button loading>testtest</Button>, {
    defaultButton: true
  })
}

const renderHelloWord = () => {
  const subTitle = props.param && props.param.title || ''
  return (
          <div>
                <Divider orientation='left'>{'颜色选择器'}</Divider>
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-around',
                  alignItems: 'center',
                  border: '1px solid #ccc',
                  marginTop: '50px'
                }}>
                    <ColorPicker/>
                </div>
            </div>
  )
}
defineExpose({
  func1
})
</script>
<style lang="css">
   @import url('./index.css');
</style>
