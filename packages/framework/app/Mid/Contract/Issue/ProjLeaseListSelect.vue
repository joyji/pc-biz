<template>
    <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DataTable } from "@amix/components";

import {onUnmounted} from "vue";
let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
    relationId: String,
    relationType: String,
    bizType: String,
    bizDirectionBig: String,
    onFormReady: Function,
    onDataReady: Function,
    onSelect: Function,
    contextPath: String,
    pageable: {
        type: Boolean,
        default: false,
    },
});
const state = reactive({
    showSupply: false,
    bizType: null,
    bizDirectionBig: null,
})
state.bizType = props.bizType
state.bizDirectionBig = props.bizDirectionBig

onMounted(() => { });

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})


const formReady = (voList) => {
    insThis.voList = voList
    props.onFormReady && props.onFormReady(voList)
}

const dataReady = (voList) => {
    insThis.voList = voList
    refreshComm();
    columnShow();
    props.onDataReady && props.onDataReady(voList)
}

const select = (key,rows) => {
    props.onSelect && props.onSelect(key,rows)
}

const refreshComm = () => {
    state.showSupply = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'BACK_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
}

//设置列是否展示
const columnShow = () => {

    //setColumnVisible
    let showSupply = state.showSupply;

    let columenShowHide = [];
    columenShowHide.push({ "c": "specificationModel", "s": true });
    columenShowHide.push({ "c": "model", "s": false });
    // columenShowHide.push({"c":"unit","s":false});
    columenShowHide.push({ "c": "unitPrice", "s": true });
    columenShowHide.push({ "c": "totalPrice", "s": true });
    columenShowHide.push({ "c": "buyUnitPrice", "s": false });
    columenShowHide.push({ "c": "buyTotalPrice", "s": false });
    columenShowHide.push({ "c": "equipmentSource", "s": true });
    columenShowHide.push({ "c": "tradeType", "s": true });
    columenShowHide.push({ "c": "isExceedPriceLimit", "s": true });
    columenShowHide.push({ "c": "supplierName", "s": true });
    columenShowHide.push({ "c": "isFirstCooperation", "s": true });
    columenShowHide.push({ "c": "dateNodedeliveryTimeWay", "s": true });
    columenShowHide.push({ "c": "dateNode", "s": true });
    columenShowHide.push({ "c": "timeNode", "s": true });
    columenShowHide.push({ "c": "deliveryTime", "s": true });
    columenShowHide.push({ "c": "warrantyPeriod", "s": true });
    columenShowHide.push({ "c": "supplierGrade", "s": true });
    columenShowHide.push({ "c": "isProvideLongService", "s": true });
    columenShowHide.push({ "c": "isProvideLockService", "s": true });
    columenShowHide.push({ "c": "equipSeller", "s": false });
    columenShowHide.push({ "c": "invoiceNo", "s": false });
    columenShowHide.push({ "c": "buyTime", "s": false });
    columenShowHide.push({ "c": "equipmentDeliveryAddress", "s": true });
    columenShowHide.push({ "c": "discountedUnitPrice", "s": false });
    columenShowHide.push({ "c": "discountedTotlePrice", "s": false });
    columenShowHide.push({ "c": "discountFactor", "s": false });

    if (showSupply) {
        columenShowHide.forEach(x => insThis.voList.setColumnVisible(x.c, (x.s)));
    } else {
        columenShowHide.forEach(x => insThis.voList.setColumnVisible(x.c, (!x.s)));
    }
    showDeviceReg();
}

const showDeviceReg = () => {
    //deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
    let bizBig = (state.bizDirectionBig == '01')
    if (state.showSupply && bizBig) {
        insThis.voList.setColumnVisible('deviceRegistrationNo', true);
        insThis.voList.setColumnVisible('isObtainAuthorization', true);
    } else {
        insThis.voList.setColumnVisible('deviceRegistrationNo', false);
        insThis.voList.setColumnVisible('isObtainAuthorization', false);
    }
}

const render = () => {
    const pageable = props.pageable?{}:{noCard: true, pageSize: 0}
    return (
        <DataTable
            dataFormId="credit-LeaseList"
            formReady={formReady}
            dataReady={dataReady}
            {...pageable}
            majorKey={"id"}
            selectionType={"multiple"}
            onSelectRow={select}
            contextPath={props.contextPath}
            params={{
                relationType: props.relationType,
                relationId: props.relationId
            }}
        />
    );
};
</script>
<style lang="less"></style>