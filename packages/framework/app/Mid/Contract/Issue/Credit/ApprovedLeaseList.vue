<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import {useAppStore} from '@/stores/app'
import {onUnmounted} from "vue";

const _this  = getCurrentInstance().proxy;
const insThis = {};
const props = defineProps({
      param: {type: Object},
      reading: {type: Boolean},
    })

const state = reactive({
  readOnly: props.reading,
  noEquipment: props.param.noEquipment,
  lesseeId: props.param.lesseeId,
  lesseeName: props.param.lesseeName,
  selectedData: [],
  issueAmt: 0,
  taskDefKey: props.param.taskDefKey,
});
const store = useAppStore()

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const select = (key, rows) => {

  rows.forEach(row => {
    if (!row.currentQuantity) {
      row.currentQuantity = row.quantity - row?.refCount ?? 0;
      row.currentBuyTotalPrice = (row.buyUnitPrice * row.currentQuantity).toFixed(2);
      row.currentDiscountedTotlePrice = (row.discountedUnitPrice * row.currentQuantity).toFixed(2);
      row.currentUseAmount = (row.discountedUnitPrice * row.currentQuantity).toFixed(2)
      row.currentRemainingAmount = (row.discountedTotlePrice - (row.usedAmount ? row.usedAmount : 0) - (row.discountedUnitPrice * row.currentQuantity)).toFixed(2)
    }
  });
  rows.sort((a,b) => b.buyUnitPrice - a.buyUnitPrice);

  insThis.selectedVolist.setData(rows);
};

// 待选择 列表
const formReadyUnSelect = (voList) => {
  insThis.unSelectedVolist = voList;
  insThis.unSelectedVolist.setColumnVisible("currentQuantity", false);
  insThis.unSelectedVolist.setColumnVisible("currentBuyTotalPrice", false);
  insThis.unSelectedVolist.setColumnVisible("currentDiscountedTotlePrice", false);
  insThis.unSelectedVolist.setColumnVisible("currentUseAmount", false);
  insThis.unSelectedVolist.setColumnVisible("currentRemainingAmount", false);
}
const dataReadyUnSelect = (voList) => {
  insThis.unSelectedVolist = voList;
  // insThis.unSelectedVolist.setSelectedRows(insThis.unSelectedVolist.getData());
}

// 已选择 列表
const formReadySelected = (voList) => {
  insThis.selectedVolist = voList;
  insThis.selectedVolist.setColumnVisible("contractAcceptResult", false);
  insThis.selectedVolist.setColumnVisible("quantity", false);
  insThis.selectedVolist.setColumnVisible("buyTotalPrice", false);
  insThis.selectedVolist.setColumnVisible("discountedTotlePrice", false);
  insThis.selectedVolist.setColumnVisible("useAmount", false);
  insThis.selectedVolist.setColumnVisible("remainingAmount", false);
  insThis.selectedVolist.setColumnsEditMode(['currentQuantity'])

  insThis.selectedVolist.setColumnRequired('currentQuantity', true);

  insThis.selectedVolist.addValidate('currentQuantityCheck', currentQuantityCheck);

}

const dataReadySelected = (voList) => {
  insThis.selectedVolist = voList;
  // 初始化页面时清空模板配置的查询到的数据
  insThis.selectedVolist.setData([]);
}

const saveApprovedLeaseList = (cb) => {
  const rows = insThis.selectedVolist.getData();
  if (rows && rows.length === 0) {
    cb('请选择要保存的行！', null);
  }
  else {
    insThis.selectedVolist.validate('equip-ApprovedLeaseList', rows, async (err) => {
      if (err) {
        cb(err);
      } else {
        try {
          await _this.$rest.post("/contractIssue/saveApprovedLeaseList", {
            contractApplyId: props.param.contractApplyId,
            taskDefKey: state.taskDefKey,
            rows
          }, null, "mid");
          cb(null, null);
        } catch (e) {
          cb('保存出错！', null);
        }
      }
    });

  }
}

const currentQuantityCheck = (value, object) => {
  return new Promise((resolve, reject) => {
      if (value && value <= (object.quantity - object.refCount)) {
        resolve({passed:true})
      } else {
        resolve({
          passed: false,
          message: '数量超过剩余可用数量'
        })
      }
  })
};

const tableOnChange = (record, code) => {
  if (code === 'currentQuantity') {
    insThis.selectedVolist.setDataRow({
      currentBuyTotalPrice: (record.buyUnitPrice * record.currentQuantity).toFixed(2),
      currentDiscountedTotlePrice: (record.discountedUnitPrice * record.currentQuantity).toFixed(2),
      currentUseAmount: (record.discountedUnitPrice * record.currentQuantity).toFixed(2),
      currentRemainingAmount: (record.discountedTotlePrice - (record.usedAmount ? record.usedAmount : 0) - (record.discountedUnitPrice * record.currentQuantity)).toFixed(2)
    }, record.equipId);
  }
}

defineExpose({
  saveApprovedLeaseList
})

const render = () => {
  return <div>
    {
      !state.noEquipment ?
          <>
            <div>
              <Fieldset legend={`租赁物（待选)—— ${state.lesseeName}`}>
                <DataTable
                    dataFormId="equip-ApprovedLeaseList"
                    formReady={formReadyUnSelect}
                    dataReady={dataReadyUnSelect}
                    noCard={true}
                    contextPath="prod"
                    disableAutoScroll={true}
                    canSelect={true}
                    majorKey={"equipId"}
                    selectionType={'multiple'}
                    params={{lesseeId: state.lesseeId === undefined ? "0" : state.lesseeId}}
                    onSelectRow={select}
                    pageSize={20}
                />
              </Fieldset>
            </div>
            <div>
              <Fieldset legend={`租赁物（已选）—— ${state.lesseeName}`}>
                <DataTable
                    dataFormId="equip-ApprovedLeaseList"
                    formReady={formReadySelected}
                    dataReady={dataReadySelected}
                    hideAdBtn={true}
                    contextPath="prod"
                    hideQuickSearch={true}
                    disableAutoScroll={true}
                    pageSize={0}
                    noCard={true}
                    majorKey={"equipId"}
                    onChange={tableOnChange}
                    // params={{lesseeId: '0'}}
                    params={{lesseeId: state.lesseeId === undefined ? "0" : state.lesseeId}}

                />
              </Fieldset>
            </div>
          </> : <div></div>
    }
  </div>;
}

</script>
<style lang='less'>

</style>
