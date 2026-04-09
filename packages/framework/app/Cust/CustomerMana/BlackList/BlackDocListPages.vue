<template>
    <component :is="render" />
  </template>
  
  <script lang="jsx" setup>
  
  import SimpleDocList from '../../../../appframe/Common/DocList/Operate/SimpleDocList.vue';
  import { onMounted, reactive } from 'vue';
  
  let _this  = getCurrentInstance().proxy;
  const props = defineProps(["param"])
  const record = props.param.record;
  const attrs = useAttrs()
  
  
  const state = reactive({
    objectType: type,
    objectId: props.param.applyId ,
    flag: false
  })
  
  onMounted(() => {
    state.flag = true;
  })
  
  const render = () => {
    return (
      <div>
        {state.flag &&
          <SimpleDocList
            objectId={state.objectId}//附件一览objectId
            objectType={state.objectType}//附件一览objectType
            record={record}
          />
        }
      </div>
    )
  }
  
  </script>
  <style lang="less"></style>