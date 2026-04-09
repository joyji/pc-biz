<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DetailInfo } from '@amix/components';
import LimitDetailInfo from "../../../../Cust/Supplier/Limit/LimitDetailInfo.vue";
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
  param: Object,
});

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const viewLimitDetail = () => {
  _this.$openModal(<LimitDetailInfo contextPath={'cust'} suppId={insThis.voinfo.getValue('custId')} shared={insThis.voinfo.getValue('custId')}/>, {
    defaultButton: true,
    title: '额度明细',
    onOk: (modal, component, btn) => {
      modal.close();
    }
  })
}

const formReady = (voinfo) => {
  insThis.voinfo = voinfo
}

const render = () => {
  return (
    <div>
      <div style={{justifyContent: 'flex-end', alignItems: 'center',display:'flex'}}>
        <Button onClick={viewLimitDetail} type='thirdly' icon={'gy-opportunity'}>{'查看动态明细'}</Button>
      </div>
      <DetailInfo
          dataFormId="contractissue-SupplierInfoDetail"
          contextPath="mid"
          params={{
            contractApplyId: props.param.contractApplyId,
          }}
          reading={true}
          formReady={formReady}
      />
    </div>
      
  );
};
</script>
<style lang="less"></style>