<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {Fieldset} from "@amix/components";
const props = defineProps(['suppAccessId'])
const _this = getCurrentInstance().proxy;
const state = reactive({
  loading:true,
  suppIds:null
})

onMounted(()=>{
  _this.$rest.get(`/supp/limit/getSuppliers/${props.suppAccessId}`).then(data=>{
    if (data.length > 0) {
      state.suppIds = data;
    }
    state.loading =false;
  })
})

const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate("equipCode", (text, record, i) => {
    return (
        <a
            onClick={() =>
                _this.$flexTabs.open("设备详情", "Prod/Library/Equip/EquipInfo", {
                  equipId: record?.equipId,
                  operationType: 'detail',
                  readOnly: true,
                })
            }
        >
          {text}
        </a>
    );
  });
}

const dataReady = (volist) => {
  _this.volist = volist;
}


const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  if(state.loading){
    return null;
  }
  return (
    <Fieldset legend="设备清单">
      <DataTable
          dataFormId="supplier-EquipmentList"
          params={{suppIds: state.suppIds}}
          formReady={formReady}
          contextPath={'cust'}
          dataReady={dataReady}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
