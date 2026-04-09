<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import { useAppStore } from '@/stores/app'
import {nextTick, onUnmounted} from "vue";
import {openDetector} from '@/pages/detectprocessor'
import {Currency, Integer} from "@amix/components";
let _this  = getCurrentInstance().proxy;
let insThis = {};
const props = defineProps(["param"])
const state = reactive({
  projManageId: props.param.projManageId,
  noEquipment: props.param.noEquipment,
  selectedData: [],
  issueAmt: 0,
  projNo:null
});
const store = useAppStore()

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const select = (key, rows) => {
  if (rows.length > 0) {
    //全部选择
    if (rows.length === insThis.unSelectedVolist.getData().length) {
      insThis.voinfo.setValue('issueContractAmt', insThis.voinfo.getValue('projAvailableAmt'))
      insThis.voinfo.setValueReadonly('issueContractAmt', true)
    } else {
      //部分选择
      let issueContractAmt = 0;
      let selectIssueContractAmt = rows.reduce((a, b) => {
        return a + (parseFloat(b.discountedTotlePrice) || 0);
      }, 0);
      let totalIssueContractAmt = insThis.unSelectedVolist.getData().reduce((a, b) => {
        return a + (parseFloat(b.discountedTotlePrice) || 0);
      }, 0);
      issueContractAmt = selectIssueContractAmt / totalIssueContractAmt * insThis.voinfo.getValue('projAvailableAmt')
      insThis.voinfo.setValue('issueContractAmt', issueContractAmt);
      insThis.voinfo.setValueReadonly('issueContractAmt', false)

    }

  }
  insThis.selectedVolist.setData(rows.sort((a,b) => b.buyUnitPrice - a.buyUnitPrice));
  selectedSetFooter();
};

//详情
const infoFormReady = (voinfo) => {
  insThis.voinfo = voinfo;
}
const infoDataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  insThis.voinfo.addValidate('checkIssueContractAmt', (text, record) => {
    return new Promise((resolve, reject) => {
      if (text <= 0) {
        resolve({
          passed: false,
          message: '本次出具合同金额需大于0'
        })
        return;
      }
      if (insThis.voinfo.getValue('projAvailableAmt') - text < 0) {
        resolve({
          passed: false,
          message: '项目剩余待出具金额需大于0'
        })
      }
      resolve({
        passed: true
      })
    })
  })
  insThis.voinfo.setItemOnChange('issueContractAmt', changeIssueContractAmt)
  changeIssueContractAmt(insThis.voinfo.getValue('issueContractAmt'))
}
const changeIssueContractAmt = (value) => {
  if (insThis.voinfo.getValue('projAvailableAmt') - value >= 0 && value >= 0) {
    insThis.voinfo.setValue('remainingIssueContractAmt', insThis.voinfo.getValue('projAvailableAmt') - value)
  }

}
//待选择 列表
const formReadyUnSelect = (voList) => {
  insThis.unSelectedVolist = voList;
}
const dataReadyUnSelect = (voList) => {
  insThis.unSelectedVolist = voList;
  insThis.unSelectedVolist.setSelectedRows(insThis.unSelectedVolist.getData());
  unSelectedSetFooter();
}

//已选择 列表
const formReadySelected = (voList) => {
  insThis.selectedVolist = voList;
}

const dataReadySelected = (voList) => {
  insThis.selectedVolist = voList;
  selectedSetFooter();
}

const unSelectedSetFooter = () =>{
  let quantity = 0;
  let buyTotalPrice= 0
  if(insThis.unSelectedVolist.getData().length>0){
    insThis.unSelectedVolist.getData().map(i=>{45
      quantity = quantity+i.quantity;
      buyTotalPrice = buyTotalPrice+i.buyTotalPrice
    })
  }
  insThis.unSelectedVolist.setTableFooter(bodyData => {
    return insThis.unSelectedVolist.getData().length>0 ? <tfoot className="summary-footer-new">
    <tr>
      <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Integer value={quantity} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Currency value={buyTotalPrice} decimalDigits={2} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
    </tr>
    </tfoot> : null;
  });
}

const selectedSetFooter = () => {
  let quantity = 0;
  let buyTotalPrice= 0
  if(insThis.selectedVolist.getData().length>0){
  insThis.selectedVolist.getData().map(i=>{
    quantity = quantity+i.quantity;
    buyTotalPrice = buyTotalPrice+i.buyTotalPrice
  })
}
insThis.selectedVolist.setTableFooter(bodyData => {
  return insThis.selectedVolist.getData().length>0 ? <tfoot className="summary-footer-new">
  <tr>
    <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header">
      <Integer value={quantity} reading/>
    </td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header">
      <Currency value={buyTotalPrice} decimalDigits={2} reading/>
    </td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
    <td rowSpan={1} colSpan={1} className="header"></td>
  </tr>
  </tfoot> : null;
});
}

const _onClose = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}


const openContractIssuanceProcess = (cb) => {
  //本次出具合同金额是否大于项目可用金额
  if (insThis.voinfo.getValue("issueContractAmt") == null) {
    _this.$Message.error('本次出具合同金额不能为空');
    return;
  }

  if (insThis.voinfo.getValue('issueContractAmt') > insThis.voinfo.getValue('projAvailableAmt')) {
    _this.$Message.error('本次出具合同金额不能大于项目可用金额，请修改。');
    return;
  }

  const detectorFunc = () => {
    let _params = {
      code: 'StartContractIssueApply',
      params: {
        projManageId: state.projManageId,
        issueContractAmt: insThis.voinfo.getValue('issueContractAmt'),
      },
      customEvent: []
    }
    let detectorModal = openDetector(_params, (breakId) => {
      detectorModal.close();
      open(cb,breakId);
    })
  }

  //本次出具合同金额是否等于项目金额
  if (insThis.voinfo.getValue('issueContractAmt') == insThis.voinfo.getValue('projAvailableAmt')) {
    _this.$Modal.confirm({
      title: '提示',
      content: '每单合同的留购价与项目审批时相同，会造成合同IRR变动，请注意！！！ ',
      onOk: () => {
        detectorFunc()
      }

    })

  } else {
    detectorFunc()
  }

};
const open = (cb,breakId) => {
  return new Promise((resolve, reject) => {
    if (insThis.voinfo.getValue("issueContractAmt") !== null) {
      state.issueAmt = insThis.voinfo.getValue("issueContractAmt")
      state.projNo = insThis.voinfo.getValue("projNo")
    }
    _this.$openLoading('合同出具中...', 2000,{maxHeight:'unset'})
    _this.$rest
        .post("/contractIssue/contractIssueHandle", {
          projInfoRequest: {
            projManageId: state.projManageId,
            issueContractAmt: state.issueAmt.toFixed(2),
            projNo:state.projNo
          },
          equipInfoRequests: insThis.selectedVolist?.getData() || [],
          breakId
        },undefined,"mid")
        .then((res) => {
          const data = res.data;
          const record = {
            taskId: data.taskId,
            contractApplyId: data.applyId,
            projManageId: data.projManageId,
            contractId: data.applyId,
            procId: data.procId,
            taskDefKey: 'ContractIssueFlow_01'
          };
          _this.$closeLoading()
          cb && cb()
          resolve(res)
          _this.$flexTabs.open("合同出具审批流", "Mid/Contract/Issue/ContractIssueApplyProcessor", {
              record,
          });
        }).catch((error) => {
          _this.$closeLoading()
          // 处理异常
          console.error(error)
          _this.$Message.error(error.message)
          reject(error);
        });
  })
}
defineExpose({
  openContractIssuanceProcess
})

const render = () => {
  return <div>
    <div>
      <Fieldset legend="项目信息">
        <DetailInfo
            dataFormId="contractissue-BackEquipmentProjInfo"
            formReady={infoFormReady}
            dataReady={infoDataReady}
            contextPath="mid"
            noCard={true}
            showPagination={false}
            params={{
              projManageId: state.projManageId === undefined ? "0" : state.projManageId,
            }}
        />
      </Fieldset>
    </div>
    {
      !state.noEquipment ?
          <>
            <div>
              <Fieldset legend="租赁物（待选）">
                <DataTable
                    dataFormId="contractissue-BackEquipmentLeaseList"
                    formReady={formReadyUnSelect}
                    dataReady={dataReadyUnSelect}
                    noCard={true}
                    contextPath="mid"
                    disableAutoScroll={true}
                    canSelect={true}
                    majorKey={"equipmentId"}
                    pageSize={0}
                    selectionType={'multiple'}
                    params={{projManageId: state.projManageId === undefined ? "0" : state.projManageId}}
                    onSelectRow={select}
                    enableTotal
                />
              </Fieldset>
            </div>
            <div>
              <Fieldset legend="租赁物（已选）">
                <DataTable
                    dataFormId="contractissue-BackEquipmentLeaseList"
                    formReady={formReadySelected}
                    dataReady={dataReadySelected}
                    hideAdBtn={true}
                    contextPath="mid"
                    hideQuickSearch={true}
                    disableAutoScroll={true}
                    pageSize={0}
                    noCard={true}
                    majorKey={"equipmentId"}
                    params={{projManageId: state.projManageId === undefined ? "0" : state.projManageId}}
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
