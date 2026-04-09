<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import ContractRelaContractEquipList from  './ContractRelaContractEquipList'
import {onUnmounted} from "vue";//引入
const props = defineProps({
  contractId: String,
  invoiceDetailId: String,
  invoiceId:String,
  readOnly:Boolean,
  contractApplyId:String,
  followId:String,
  maxRelaCount:String
})
const _this = getCurrentInstance().proxy;
let insThis = {};

//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const formReady = (volist) => {
  insThis.volist = volist;
  if (!props.readOnly){
    insThis.volist.addButton([
      {
        name: '新增',
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        onClick: addRow
      },{
        name: '删除',
        type: 'primary',
        selectBindTip:'请选择一条数据',
        selectBind: rows => isBtnDisabled(rows),
        onClick: deleteRow
      }
    ])
  }

  insThis.volist.addValidate('relationCount', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) > 0) {
        if (props.maxRelaCount !== null && Number(parseFloat(props.maxRelaCount).toFixed(2)) < Number(value.toFixed(2))) {
          resolve({
            passed: false,
            message: '当前关联数量应小于等于当前明细数量'
          })
        }else {
          resolve({
            passed: true
          })
        }
      }else{
        resolve({
          passed: false,
          message: '必须为正数'
        })

      }
    })
  });
}

const isBtnDisabled = (rows) => {
  if (rows.length !== 1) {
    return true;
  }
}

const addRow = () => {
  _this.$openModal(<ContractRelaContractEquipList
      followId={props.followId}
      invoiceDetailId={props.invoiceDetailId}
      contractId={props.contractId}
      readOnly={props.readOnly}
      contractApplyId={props.contractApplyId}
      invoiceId={props.invoiceId}/>, {
    title: '新增合同租赁物',
    width: '80%',
    defaultButton: true,
    onOk: (modal, component,btn) => {
      _this.$openLoading("保存中...",2001,{maxHeight:'unset',height: '85vh'});
      component.addInvoiceRelaEquip((flag, values) => {
        if (flag) {
          modal.close();
        }
        refresh();
        _this.$closeLoading()
      })
    },
  });
}

const deleteRow = () =>{
  const selectedRow = insThis.volist.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      insThis.volist.deleteRows(selectedRow).then(() => {
        refresh();
      })
    }
  });

}


const saveList = () =>{
  insThis.volist.saveData().then(res => {
      refresh();
    });
}

const refresh = () =>{
  insThis.volist.refresh();
}

// 监听table值改变事件
const tableOnChange = (record,code) => {
  saveList();
}

const render = () => {
  return <DataTable
      dataFormId="follow-InvoiceRelaContractEquip"
      formReady={formReady}
      contextPath="after"
      pageSize={0}
      params={{
        contractId: props.contractId,
        contractApplyId:props.contractApplyId,
        invoiceDetailId: props.invoiceDetailId
      }}
      editMode={!props.readOnly}
      onChange={tableOnChange}
      enableTotal
  />;
}

defineExpose({
  saveList,
  refresh
})
</script>
<style lang='less'>

</style>
