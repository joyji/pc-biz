<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {cache} from "@amix/tools";

import ProductBrief from '../Config/ProductBrief.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

// _this.operationFunction = {
//   code: 'operation',
//   cb: (text, record, i) => {
//     return (
//         <div>
//           <Button style={{border: "0px"}} onClick={() => openProdBrief(record)}>产品简介</Button>&nbsp;
//           <Button style={{border: "0px"}} onClick={() => startupProj(record)}>发起项目</Button>&nbsp;
//         </div>
//     )
//   }
// };
_this.operationObject = {
  title: '操作',
  key: 'operation'
};

const formReady = (voList) => {
  _this.voList = voList
  // _this.voList.setColumnTemplate(_this.operationFunction.code, _this.operationFunction.cb);
  _this.voList.addButton([{
    name: "产品简介",
    type: "primary",
    //icon: "Icon-Btn-Add-2",
    permissionCode: 'B309',
    onClick: () => openProdBrief() 
  }, {
    name: "发起项目",
    type: "primary",
    selectBind: true,
    permissionCode: 'B310',
    onClick: () => startupProj()
  }]);
}

// 产品简介
const openProdBrief = () => {
  const selectedRow = _this.voList.getSelectedRow();
  if (!selectedRow ) {
      _this.$Message.warn('请选中一条记录');
      return;
  }
  const productId = selectedRow.productId;
  _this.$openModal(<ProductBrief productId={productId} reading={true}/>, {
    title: '金融产品简介',
    defaultButton: false,
    onCancel(a, b) {
    }
  });
}

// 发起项目
const startupProj = () => {
  let selectedRow = _this.voList.getSelectedRow()
  let projCreditTabs = _this.$flexTabs.getTabs().find(i=>i.__id==="B10-01-01-01");
  if(projCreditTabs){
    _this.$flexTabs.close("B10-01-01-01")
  }
  _this.$flexTabs.open('项目授信','Pre/Credit/ManageCredit/ProjAudit/ProjCreditTabs',{
    prodInfo:selectedRow
  },"B10-01-01-01")
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
      <DataTable
         dataFormId="product-prodQueryToolsList"
         formReady={formReady}
         //dataReady={dataReady}
         openAdSearch={true}
         operationFunction={_this.LinkedTemplate}
         operationObject={_this.operationObject}
         params={{}}
         pageSize={20}
         autoScroll={true}
         contextPath={'Prod'}
      />
  )
}
</script>
<style lang='less'>
</style>

