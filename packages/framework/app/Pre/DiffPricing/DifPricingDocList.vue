<template>
  <component :is="render" />
</template>

<script lang="jsx" setup>

import CommonDocListItemList from '../../../appframe/Common/DocList/Operate/CommonDocListItemList.vue';
import { onMounted, reactive } from 'vue';

let _this  = getCurrentInstance().proxy;
const props = defineProps(["param"])
const record = props.param.record;
const attrs = useAttrs()


const state = reactive({
  objectType: 'DIF_PRICING',
  objectId: props.param.id ,
  flag: false
})

onMounted(() => {
  state.flag = true;
})

const render = () => {
  return (
    <div>
      {state.flag &&
        <CommonDocListItemList
          objectId={state.objectId}//附件一览objectId
          objectType={state.objectType}//附件一览objectType
          record={record}
          readOnly={props.param.readOnly}
          hideHistory='1'
        />
      }
    </div>
  )
}

</script>
<style lang="less"></style>