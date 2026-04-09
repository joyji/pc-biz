<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import LimitDetailInfo from '../../../../Cust/Supplier/Limit/LimitDetailInfo.vue';

const attrs = useAttrs();

const props = defineProps(['supplierCustId','suppAccessId']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;

}

const formReady1 = (voList) => {
  _this.voList = voList;

}

const refresh = () => {
  _this.voInfo.refresh();
  _this.voList.refresh();
}

const view = () => {
  _this.$openModal(<LimitDetailInfo suppId={props.supplierCustId} readOnly={true} shared={props.supplierCustId}/>, {
    defaultButton: true,
    title: '查看动态明细',
    width: '65%',
    onOk: (modal, component, btn) => {
      modal.close();
    },
    onCancel: (a, b) => {
    }
  });
}


const render = () => {
  return (
    <div >
      <div style={{ paddingLeft: '20px' }}>
        <Button style={{ height: 30 }} onClick={refresh} type='secondary'>刷新页面</Button>&nbsp;&nbsp;&nbsp;
        <Button style={{ height: 30 }} onClick={view} type='secondary'>查看动态明细</Button>
      </div>
      <Fieldset legend={"供应商额度信息"} showArrow={true}>
        <DetailInfo
          dataFormId="supplier-AfterUseCreditConditionInfo"
          params={{
            suppId: props.supplierCustId
          }}
          formReady={formReady}
          contextPath={"cust"}
          reading={true}
        />
      </Fieldset>
      <Fieldset legend={"供应商特殊事项"} showArrow={true}>
        <DataTable
          dataFormId="supplier-SpecialEventList"
          params={{
            suppId: props.supplierCustId
          }}
          formReady={formReady1}
          contextPath={"cust"}
          disableAutoScroll={true}
        />
      </Fieldset>
    </div>
  )
}

defineExpose({

})
</script>
