<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,} from '@amix/components';
import {nextTick, onUnmounted} from 'vue';

const props = defineProps({
  contractApplyId: String,
  taskDefKey: String,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  compare: {
    type:Boolean,
    default:false
  },
  ready:Function
})
const _this = getCurrentInstance().proxy;
let insThis = {}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  insThis.voinfo.setItemOnChange('lessorId', (value) => {
    lessorIdChangeEvent(value)
  })
  if (insThis.voinfo.getValue('virtualAccount') === 'Y') {
    insThis.voinfo.setItemVisible('companyAccountName', false)
    insThis.voinfo.setItemVisible('companyBankName', false)
    insThis.voinfo.setItemVisible('companyAccountNumber', false)
    insThis.voinfo.setItemVisible('virtualAccountName', true)
    insThis.voinfo.setItemVisible('virtualOpeningBank', true)
    insThis.voinfo.setItemVisible('virtualAccountNumber', true)
  } else {
    insThis.voinfo.setItemVisible('companyAccountName', true)
    insThis.voinfo.setItemVisible('companyBankName', true)
    insThis.voinfo.setItemVisible('companyAccountNumber', true)
    insThis.voinfo.setItemVisible('virtualAccountName', false)
    insThis.voinfo.setItemVisible('virtualOpeningBank', false)
    insThis.voinfo.setItemVisible('virtualAccountNumber', false)
  }



  if (!props.compare && (props.taskDefKey === "ContractIssueFlow_05" || props.taskDefKey === "ContractChangeFlow_05")) {
    insThis.voinfo.setValueReadonly("lessorId", false)
  } else {
    insThis.voinfo.setValueReadonly("lessorId", true)
  }
  props.ready&&props.ready()
}

const lessorIdChangeEvent = (value) => {
  if (value != null) {
    _this.$rest.post('/contractIssue/queryLessorBaseInfo', {
      'contractApplyId': props.contractApplyId,
      'lessorId': value
    }, undefined, "mid").then(result => {
      const data = result.data;
      let name = insThis.voinfo.getDictItems('lessorId').find(i => i.code === value)['name'];
      insThis.voinfo.setValue('lessorName', name);
      insThis.voinfo.setValue('objectCertNo', data.objectCertNo);
      insThis.voinfo.setValue('leasePerson', data.leasePerson);
      insThis.voinfo.setValue('leasePlace', data.leasePlace);
      insThis.voinfo.setItemTips('leasePlace', data.leasePlace);
      insThis.voinfo.setValue('contactName', data.contactName);
      insThis.voinfo.setValue('contactAddress', data.contactAddress);
      insThis.voinfo.setItemTips('contactAddress', data.contactAddress);
      insThis.voinfo.setValue('contactTel', data.contactTel);
      insThis.voinfo.setValue('contactFax', data.contactFax);
      insThis.voinfo.setValue('contactPost', data.contactPost);
      insThis.voinfo.setValue('companyAccountName', data.companyAccountName);
      insThis.voinfo.setValue('companyBankName', data.companyBankName);
      insThis.voinfo.setValue('companyAccountNumber', data.companyAccountNumber);
      //虚拟号
      insThis.voinfo.setValue('virtualAccount', data.virtualAccount);
      insThis.voinfo.setValue('virtualId', data.virtualId);
      insThis.voinfo.setValue('virtualAccountNumber', data.virtualAccountNumber);
      insThis.voinfo.setValue('virtualAccountName', data.virtualAccountName);
      insThis.voinfo.setValue('virtualOpeningBank', data.virtualOpeningBank);
      insThis.voinfo.setValue('virtualAccountNo', data.virtualAccountNo);
      insThis.voinfo.setValue('virtualParentAccountName', data.virtualParentAccountName);
      insThis.voinfo.setValue('ifVirtualSuccess', data.ifVirtualSuccess);


      insThis.voinfo.setValue('invoiceObj', name);
      insThis.voinfo.setItemTips('invoiceObj', name);
      insThis.voinfo.setValue('invoiceTaxNumber', data.invoiceTaxNumber);
      insThis.voinfo.setValue('invoiceAddress', data.invoiceAddress);
      insThis.voinfo.setValue('invoiceTel', data.invoiceTel);
      insThis.voinfo.setValue('invoiceAccount', data.invoiceAccount);
      insThis.voinfo.setValue('invoiceBank', data.invoiceBank);
      insThis.voinfo.setItemTips('invoiceBank', data.invoiceBank);
      if (data.virtualAccount === 'Y') {
        insThis.voinfo.setItemVisible('companyAccountName', false)
        insThis.voinfo.setItemVisible('companyBankName', false)
        insThis.voinfo.setItemVisible('companyAccountNumber', false)
        insThis.voinfo.setItemVisible('virtualAccountName', true)
        insThis.voinfo.setItemVisible('virtualOpeningBank', true)
        insThis.voinfo.setItemVisible('virtualAccountNo', true)
      } else {
        insThis.voinfo.setItemVisible('companyAccountName', true)
        insThis.voinfo.setItemVisible('companyBankName', true)
        insThis.voinfo.setItemVisible('companyAccountNumber', true)
        insThis.voinfo.setItemVisible('virtualAccountName', false)
        insThis.voinfo.setItemVisible('virtualOpeningBank', false)
        insThis.voinfo.setItemVisible('virtualAccountNo', false)
      }
      nextTick(() => {
        saveLessorBaseInfo().then(res => {
          _this.$rest.get(`/contractIssue/existOtherLessorSignatory/${props.contractApplyId}/${value}`, { contextPath: 'mid' }, undefined, "mid")
            .then(res => {
              if (res.data) {
                _this.$Modal.info({
                  title: '切换出租人操作告知',
                  content: <div style={{ whiteSpace: 'pre-wrap' }} >请注意，切换出租人并保存后、需要重新生成合同文本</div>,
                  width: '600px',
                  onOk: () => { }
                })
              }
            }).catch(err => {
              console.log(err)
            })
        }).catch(err => {
          console.log(err)
          _this.$Message.error(`切换出租人保存失败：${err.message}`)
          insThis.voinfo.setValue('lessorId', null);
          insThis.voinfo.setValue('lessorName', null);
        })
      })
    }).catch(err => {
      console.log(err)
      _this.$Message.error(err.message)
      insThis.voinfo.setValue('lessorId', null);
      insThis.voinfo.setValue('lessorName', null);
    });
  }
}

const saveLessorBaseInfo = (cb) => {
  const lessorIdDict = insThis.voinfo.getDictItem('lessorId', insThis.voinfo.getValue('lessorId'))
  return insThis.voinfo.saveData((err, value) => {
  }, {lessorName: lessorIdDict.name});
}

const validateLessorBaseInfo = (cb) => {
  const lessorIdDict = insThis.voinfo.getDictItem('lessorId', insThis.voinfo.getValue('lessorId'))
  return insThis.voinfo.validate((err, value) => {
    cb && cb(err, value);
  }, {lessorName: lessorIdDict.name});
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-LessorBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        contextPath="mid"
        reading={props.readOnly}
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        columnNumber={props.compareId?1:0}
    />
  </div>;
}
defineExpose(({
  saveLessorBaseInfo,
  validateLessorBaseInfo
}))
</script>
<style lang='less'>

</style>
