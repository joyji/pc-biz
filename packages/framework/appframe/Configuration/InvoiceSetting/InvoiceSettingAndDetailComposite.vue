<script lang="jsx" setup>


import InvoiceSettingDetailInfo from "./InvoiceSettingDetailInfo.vue";
import InvoiceSettingDetailList from "./InvoiceSettingDetailList.vue";

let _this  = getCurrentInstance().proxy;
const props = defineProps({param: Object})
const state = reactive({
    listReady:false,
})
const invoiceSettingDetailInfoRef = ref();
const invoiceSettingDetailListRef = ref();

const saveInvoiceSettingDetailInfo = (callback) => {

    invoiceSettingDetailListRef.value.validate((err) => {
        if (!err) {
            const datalist = invoiceSettingDetailListRef.value.getData();
            invoiceSettingDetailInfoRef.value.saveData(datalist, callback)
        }else{
            _this.$Message.error(err.message)
        }
    })


}
const setListReady = () =>{
    state.listReady = true
}
const invoiceTypeOnChange = (value)=>{
  state.invoiceType = value
}

const getInvoiceType = (value)=>{
  return state.invoiceType;
}
const _render = () => {
    return (
        <div>
            {
                state.listReady&&
                <InvoiceSettingDetailInfo ref = {invoiceSettingDetailInfoRef} settingId={props.param?.settingId} invoiceSettingDetailListRef = {invoiceSettingDetailListRef.value}invoiceTypeOnChange={invoiceTypeOnChange} />

            }
            <InvoiceSettingDetailList setListReady={setListReady} getInvoiceType={getInvoiceType} ref = {invoiceSettingDetailListRef} settingId={props.param?.settingId} operation={props.param.operation} invoiceSettingDetailInfoRef={invoiceSettingDetailInfoRef.value}/>
        </div>
    )
}

defineExpose({saveInvoiceSettingDetailInfo})

</script>

<template>
    <component :is = "_render" />
</template>

<style lang="less">

</style>