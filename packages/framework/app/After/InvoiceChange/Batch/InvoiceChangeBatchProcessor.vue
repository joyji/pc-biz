<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";


// let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;
const ready = (processor) => {
  _this.processor = processor;
}
const handlerSave = (processor, param) => {
  console.log(props.param)
  const otherInfo = _this.processor.getSubRegionComponent("InvoiceChangeBatch");
  const result = otherInfo.getBatchData();
  _this.$rest.post('/InvoiceChange/saveInfo', {
    "contractNo": result.contractNo,
    "dataInfo": result.dataInfo,
    "billingSettingRecordPO": result.invoiceData.afterData,
    "recordId": result.recordId
  }, null, 'after').then((res) => {
    if (res.code === "00000000") {
      _this.$Message.success("保存成功");
    } else {
      _this.$Message.error("保存失败");
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const handleSubmit = (processor, param) => {
  const otherInfo = _this.processor.getSubRegionComponent("InvoiceChangeBatch");
  const result = otherInfo.getBatchData();
  if (param.record.taskDefKey === 'InvoiceChangeBatchProcess_01'){
    otherInfo.validate(e=>{
      if (result.contractData.chooseData.length === 0) {
        _this.$Message.warn("开票信息变更中,未添加需要变更的项目信息,请添加!")
        return
      }
      let custName=result.dataInfo.custName
      let invoiceCustName=result.invoiceData.afterData.invoiceCustName
      if (custName!==invoiceCustName){
        _this.$Modal.confirm({
          title: "提交确认",
          content: "当前变更后的开票对象不是对应业务合同的承租人名称,请注意",
          onOk: () => {
            _this.$rest.post('/InvoiceChange/saveInfo', {
              "contractNo": result.contractNo,
              "dataInfo": result.dataInfo,
              "billingSettingRecordPO": result.invoiceData.afterData,
              "recordId": result.recordId
            }, null, 'after').then((res) => {
              if (res.code === "00000000") {
                _this.$Message.success("保存成功");
                TaskResolve.commit(param)
              } else {
                _this.$Message.error("保存失败");
              }
            }).catch(e => {
              _this.$Notify.error(e.message);
            });
          }
        });
      }else {
        _this.$rest.post('/InvoiceChange/saveInfo', {
          "contractNo": result.contractNo,
          "dataInfo": result.dataInfo,
          "billingSettingRecordPO": result.invoiceData.afterData,
          "recordId": result.recordId
        }, null, 'after').then((res) => {
          if (res.code === "00000000") {
            _this.$Message.success("保存成功");
            TaskResolve.commit(param)
          } else {
            _this.$Message.error("保存失败");
          }
        }).catch(e => {
          _this.$Notify.error(e.message);
        });
      }
    })
  }else {
    _this.$rest.post('/InvoiceChange/saveInfo', {
      "contractNo": result.contractNo,
      "dataInfo": result.dataInfo,
      "billingSettingRecordPO": result.invoiceData.afterData,
      "recordId": result.recordId
    }, null, 'after').then((res) => {
      if (res.code === "00000000") {
        _this.$Message.success("保存成功");
        TaskResolve.commit(param)
      } else {
        _this.$Message.error("保存失败");
      }
    }).catch(e => {
      _this.$Notify.error(e.message);
    });
  }

}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const InvoiceChangeBatchProcessor = {
    handleSubmit,
    handlerSave
  }
  const comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(props.param.__id)
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSubmit
})
</script>