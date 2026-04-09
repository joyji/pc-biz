<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from '@amix/components';

const props = defineProps({
  list: String,
  handoverStatus: String
})
const _this = getCurrentInstance().proxy;

const dataReady = (voinfo) => {
  _this.voinfo = voinfo;
}
const updateInvoiceHandover = (cb) => {
  _this.voinfo.setData({
    list: props.list,
    handoverStatus: props.handoverStatus,
  });
  nextTick(()=>{
    return _this.voinfo.saveData((err, value) => {
      cb && cb(err, value);
    });
  })

}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="invoice-InvoiceHandoverInfo"
        dataReady={dataReady}
        contextPath="mid"
        params={{
          invoiceHandoverId: null
        }}
    />
  </div>;
}

defineExpose({
  updateInvoiceHandover
})

</script>
<style lang='less'>

</style>
