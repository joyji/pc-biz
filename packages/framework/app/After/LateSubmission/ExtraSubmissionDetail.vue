<!--报送例外详情-->
<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import AddExtraSubDetailReported from "./AddExtraSubDetailReported.vue";
import AddExtraSubDetailNoReport from "./AddExtraSubDetailNoReport.vue";
import PersonAmtList from "./PersonAmtList.vue";
import numeral from "numeral";

let _this  = getCurrentInstance().proxy;

const props = defineProps(['param','readOnly']);

const state = reactive({ "submissionTaskId": props.param.submissionTaskId, "contractIds": props.param.contractIds });

let initDataReported = reactive([]);
let initDataNoReport = reactive([]);
onMounted(() => {
  console.log("例外报送详情·······")
  console.log(props.param)
  console.log(props.readOnly)
  // if (props.param.record.firstLaunch === true) {
  //   console.log("请求初始化数据")
  //   _this.$rest.post('/latesubmission/extraFirstInitDataReported', { contractIds: props.param.contractIds }, null, 'after').then(ret => {
  //     if (ret.code === '00000000') {
  //       initDataReported = ret.data
  //
  //
  //     }
  //     console.log(ret)
  //   })
  //   _this.$rest.post('/latesubmission/extraFirstInitDataNoReport', { contractIds: props.param.contractIds }, null, 'after').then(ret => {
  //     if (ret.code === '00000000') {
  //       initDataNoReport = ret.data
  //
  //
  //     }
  //     console.log(ret)
  //   })
  // }

})

onUnmounted(() => {
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
  console.log("详情页卸载")
  _this.$flexTabs.refresh(props.param.preId)
});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const getReason = () => {
  return _this.voInfo.getData()
}
const getSubmissionTaskId = () => {
  return props.param.submissionTaskId;
}
// 已上报
const reportedFormReady = (voList) => {
  _this.voListReported = voList
  _this.voListReported.setColumnTemplate('personAmt', (text, record, i) => {
    if(text===undefined||text===null){
      return '--'
    }
    return (<a onClick={() => openPersonAmtPage(text, record, i)}>{numeral(text).format('0,0.00')}</a>)
  })
  if(!props.readOnly){
    _this.voListReported.setColumnsEditMode(['specialAmt'])
  }
  if(!props.readOnly){
    _this.voListReported.addButton(
        [
          {
            name: '新增',
            type: "primary",
            onClick: addReported
          },
          {
            name: '删除',
            onClick: delReported
          }
        ]
    )
  }
  _this.voListReported.addValidate('validateSpecialAmt',(value,object)=>{
    return new Promise((resolve, reject) => {
      if(value==null&&undefined){
        resolve({
          passed:false,
          message: '请输入特殊核销金额！'
        })

      }
      if(value>object.lateBound){
        resolve({
          passed:false,
          message: '特殊核销金额需小于等于逾期租金！'
        })
        nextTick(()=>{
          _this.voListReported.setDataRow({specialAmt:0},object.capitalScheduleId)

        })
      }
      if(value<0){
        resolve({
          passed:false,
          message: '特殊核销金额需大于0！'
        })
        nextTick(()=>{
          _this.voListReported.setDataRow({specialAmt:0},object.capitalScheduleId)

        })
      }
      resolve({passed: true})
    })
  })
}

const openPersonAmtPage = (text, record, i) => {
  _this.$openModal(<PersonAmtList param={{capitalScheduleId:record.capitalScheduleId}} />, {
    defaultButton: true,
    title: '人工查账',
    width: '60%',
    onOk: (modal, component, btn) => {


      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

const reportedDataReady = (voList) => {
  _this.voListReported = voList
  _this.voListReported.addRows(initDataReported)
}
const addReported = () => {
  _this.$openModal(<AddExtraSubDetailReported params={{ contractIds: props.param.contractIds }} />, {
    defaultButton: true,
    title: '已上报新增逾期明细',
    width: '80%',
    onOk: (modal, component, btn) => {
      const selected = component.getSelected();
      console.log("已上报选中的逾期明细数据：")
      console.log(selected)
      if (!selected.length > 0) {
        _this.$Notify.error("至少选中一行数据");
        return
      }
      // 发起校验逻辑
      const capitalScheduleIds = selected.map(i => i.capitalScheduleId).join(",")
      _this.$rest.post('/latesubmission/checkExtraAdd', {
        capitalScheduleIds,
        "submissionTaskId": props.param.submissionTaskId
      }, null, 'after').then((value) => {
        if (value.code === "00009999") {
          // 校验不通过
          _this.$Notify.error(value.msg);

        } else {
          _this.$rest.post('/latesubmission/extraSaveData', {
            "data":{
              "submissionTaskId": props.param.submissionTaskId,
              "reportedData":selected
            }

          }, null, 'after').then((value) => {
            _this.voListReported.refresh()
            modal.close()  // 请求成功处理"
          }).catch(e => {
            _this.$Notify.error(e.message);
          });
        }
      }).catch(e => {
        _this.$Notify.error(e.message);
      });


    },
    onCancel: (a, b) => {
    }
  });
}
const delReported = () => {
  const selectedRows = _this.voListReported.getSelectedRows()
  if(selectedRows.length > 0){
    _this.$Modal.confirm({
      title: '操作提示',
      content: '是否确认删除？',
      onOk: () => {
        _this.voListReported.invoke("deleteData",{data:selectedRows,submissionTaskId: props.param.submissionTaskId},).then(()=>{
          _this.voListReported.refresh()
        })
      },
      onCancel() {
      }
    })

  }else{
    _this.$Notify.info("请选择要删除的数据");
  }
}
const getReportedData = () => {
  return _this.voListReported.getData()
}
// 未上报
const noReportFormReady = (voList) => {
  _this.voListNoReport = voList
  if(!props.readOnly){
    _this.voListNoReport.setColumnsEditMode(['specialAmt'])
  }

  _this.voListNoReport.setColumnTemplate('personAmt', (text, record, i) => {
    if(text===undefined||text===null){
      return '--'
    }
    return (<a onClick={() => openPersonAmtPage(text, record, i)}>{numeral(text).format('0,0.00')}</a>)
  })
  if(!props.readOnly){
    _this.voListNoReport.addButton(
        [
          {
            name: '新增',
            type: "primary",
            onClick: addNoReported
          },
          {
            name: '删除',
            onClick: delNoReported
          }
        ]
    )
  }
  _this.voListNoReport.addValidate('validateSpecialAmt',(value,object)=>{
    return new Promise((resolve, reject) => {
      if(value==null&&undefined){
        resolve({
          passed:false,
          message: '请输入特殊核销金额！'
        })

      }
      if(value>object.lateBound){
        resolve({
          passed:false,
          message: '特殊核销金额需小于等于逾期租金！'
        })
        nextTick(()=>{
          _this.voListNoReport.setDataRow({specialAmt:0},object.capitalScheduleId)
        })
      }
      if(value<0){
        resolve({
          passed:false,
          message: '特殊核销金额需大于0！'
        })
        nextTick(()=>{
          _this.voListNoReport.setDataRow({specialAmt:0},object.capitalScheduleId)
        })
      }
      resolve({passed: true})
    })
  })
}
const noReportDataReady = (voList) => {
  _this.voListNoReport = voList
  _this.voListNoReport.addRows(initDataNoReport)
}
const addNoReported = () => {
  _this.$openModal(<AddExtraSubDetailNoReport params={{ contractIds: props.param.contractIds }} />, {
    defaultButton: true,
    title: '未上报新增逾期明细',
    width: '80%',
    onOk: (modal, component, btn) => {
      const selected = component.getSelected();
      console.log("未上报选中的逾期明细数据：")
      console.log(selected)
      if (!selected.length > 0) {
        _this.$Notify.error("至少选中一行数据");
        return
      }
      // 发起校验逻辑
      const capitalScheduleIds = selected.map(i => i.capitalScheduleId).join(",")
      _this.$rest.post('/latesubmission/checkExtraAdd', {
        capitalScheduleIds,
        "submissionTaskId": props.param.submissionTaskId
      }, null, 'after').then((value) => {
        if (value.code === "00009999") {
          // 校验不通过
          _this.$Notify.error(value.msg);

        } else {
          _this.$rest.post('/latesubmission/extraSaveData', {
            "data":{
              "submissionTaskId": props.param.submissionTaskId,
              "reportedData":selected
            }

          }, null, 'after').then((value) => {
            _this.voListNoReport.refresh()
            modal.close()  // 请求成功处理"
          }).catch(e => {
            _this.$Notify.error(e.message);
          });


        }
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
      // =============>


    },
    onCancel: (a, b) => {
    }
  });
}
const delNoReported = () => {
  const selectedRows = _this.voListNoReport.getSelectedRows()
  if(selectedRows.length > 0){
    _this.$Modal.confirm({
      title: '操作提示',
      content: '是否确认删除？',
      onOk: () => {
        _this.voListNoReport.invoke("deleteData",{data:selectedRows,submissionTaskId: props.param.submissionTaskId},).then(()=>{
          _this.voListNoReport.refresh()
        })
      },
      onCancel() {

      }
    })

  }else{
    _this.$Notify.info("请选择要删除的数据");
  }

}
const getNoReportedData = () => {
  return _this.voListNoReport.getData()
}
const refresh = () => {
   _this.voListNoReport.refresh()
  _this.voListReported.refresh()
}
const reportedHandleColunmChange = (data, col) => {
  // console.log(data)
  // if(data.specialAmt>data.lateBound){
  //   data.specialAmt=''
  //   nextTick(()=>{
  //     _this.voListReported.setDataRow(data,data.__key)
  //   })
  //
  // }
}

const noReportHandleColunmChange = (data, col) => {
  // if(data.specialAmt>data.lateBound){
  //   data.specialAmt=''
  //   nextTick(()=>{
  //     _this.voListNoReport.setDataRow(data,data.__key)
  //   })
  //
  // }
}
const getContractIds = () => {
  return props.param.contractIds
}
const _render = () => {
  return (
    <div>
      <div style="margin-top:20px;padding-left:34px;color:red;font-size:12px">
        请注意：流程审批通过后，若特殊核销金额可覆盖逾期金额，则当期租金视为已无逾期租金！若特殊核销金额无法覆盖逾期金额，则实际报送逾期金额为【逾期租金-特殊核销金额】。
      </div>
      <Fieldset legend="申请信息">
        <DetailInfo
          dataFormId="latesubmission-extraSubDetailReason"
          dataReady={dataReady}
          reading={props.readOnly}
          contextPath="after"
          params={{ submissionTaskId: state.submissionTaskId }}
        />
      </Fieldset>
      <Fieldset legend="【已上报】逾期明细信息">
        <DataTable
          dataFormId="latesubmission-extraSubDetailReported"
          formReady={reportedFormReady}
          dataReady={reportedDataReady}
          contextPath="after"
          selectionType="multiple"
          majorKey={"capitalScheduleId"}

          reading={props.readOnly}
          params={{ submissionTaskId: state.submissionTaskId }}

        />
      </Fieldset>
      <Fieldset legend="【未上报】逾期明细信息">
        <DataTable
          dataFormId="latesubmission-extraSubDetailNoReport"
          formReady={noReportFormReady}
          dataReady={noReportDataReady}
          contextPath="after"
          selectionType="multiple"
          majorKey={"capitalScheduleId"}
          params={{ submissionTaskId: state.submissionTaskId }}

        />
      </Fieldset>
    </div>

  )
}
defineExpose({
  // 暴露方法供父组件调用
  getNoReportedData,
  getReportedData,
  getReason,
  getSubmissionTaskId,
  getContractIds,
  refresh
})
</script>
