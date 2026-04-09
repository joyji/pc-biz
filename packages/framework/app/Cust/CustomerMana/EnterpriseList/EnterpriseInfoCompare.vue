<script lang="jsx" setup>

    import {DetailInfo} from "@amix/components"
    

    let _this  = getCurrentInstance().proxy
    const props = defineProps(['applyId','custId','readOnly','compareL','compareR','compareId','showDiff','invoiceInfoChangeCallback','dataReady'])

    const formReady = (voinfo) => {
        _this.voinfo = voinfo
    }

    const dataReady = (voinfo) => {
        _this.voinfo = voinfo;
        const invoiceInfoChange = _this.voinfo.getValue('invoiceInfoChange');
            hideItem(invoiceInfoChange);
        props.invoiceInfoChangeCallback && props.invoiceInfoChangeCallback(invoiceInfoChange);
        props.dataReady&&props.dataReady()
    }

    const hideItem = (invoiceInfoChange) => {
        if(invoiceInfoChange){
            if(invoiceInfoChange==='N'){
                _this.voinfo.setItemVisible('taxNo', false)
                _this.voinfo.setItemVisible('taxQualification', false)
                _this.voinfo.setItemVisible('openingBank', false)
                _this.voinfo.setItemVisible('bankAccountNo', false)
                _this.voinfo.setItemVisible('invoiceAddress', false)
                _this.voinfo.setItemVisible('invoiceTelephone', false)
            }else{
                _this.voinfo.setItemVisible('taxNo', true)
                _this.voinfo.setItemVisible('taxQualification', true)
                _this.voinfo.setItemVisible('openingBank', true)
                _this.voinfo.setItemVisible('bankAccountNo', true)
                _this.voinfo.setItemVisible('invoiceAddress', true)
                _this.voinfo.setItemVisible('invoiceTelephone', true)
            }
        }



    }

    const refresh = () => {
        _this.voinfo.refresh(undefined,()=>{
            const invoiceInfoChange = _this.voinfo.getValue('invoiceInfoChange');
            hideItem(invoiceInfoChange);
            props.invoiceInfoChangeCallback && props.invoiceInfoChangeCallback(invoiceInfoChange);
        });

    }

    const _render = () => {
        return <div>
            <DetailInfo
                dataFormId={'cust-EnterpriseInfoChangeCompare'}
                dataReady={dataReady}
                formReady={formReady}
                params={
                    props.compareR? {compareR: props.compareR,applyId: props.applyId,}:{compareL: props.compareL, applyId: props.applyId}
                }
                reading={props.readOnly}
                compareL={props.compareL}
                compareR={props.compareR}
                compareId={props.compareId}
                showDiff={props.showDiff}
                contextPath={'cust'}
            />
        </div>;
    }

    defineExpose({hideItem,refresh})

</script>

<template>
    <component :is = "_render" />
</template>

<style lang="less">

</style>