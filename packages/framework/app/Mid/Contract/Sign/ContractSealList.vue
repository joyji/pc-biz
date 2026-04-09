<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractSealInfo from './ContractSealInfo.vue';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  contractApplyId: String,
  taskDefKey: String,
  readOnly: Boolean
})

const formReady = (volist) => {
  _this.volist = volist;
  if(!props.readOnly) {
    if(props.taskDefKey == 'ContractSignFlow_01' || props.taskDefKey == 'ContractSignFlow_06'){
      volist.addButton([{
            name: '新增',
            onClick: openAddSeal
          },{
            name: '修改',
            onClick: openModifySeal
          },{
            name: '删除',
            onClick: removeSeal
          }]
      )
    }
    if(props.taskDefKey == 'ContractSignFlow_10'){
      volist.addButton([{
            name: '生成用印密钥',
            onClick: generateSealCode
          }]
      )
    }
  }
};

const openAddSeal = () => {
  _this.$openModal(<ContractSealInfo contractApplyId={props.contractApplyId} taskDefKey={props.taskDefKey}/>, {
    title: '新增',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.saveContractSealInfo((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}
const openModifySeal = () => {
  const rows = _this.volist.getSelectedRows();
  if (rows.length === 0) {
    _this.$Notify.error({
      message: '请至少选中一条记录'
    });
  } else if (rows.length > 1) {
    _this.$Notify.error({
      message: '只能选择修改一条记录'
    });
  }
  const row = rows[0]
  _this.$openModal(<ContractSealInfo contractApplyId={props.contractApplyId} sealId={row.sealId} taskDefKey={props.taskDefKey}/>, {
    title: '修改',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.saveContractSealInfo((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}
const removeSeal = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Notify.error({
      message: '请至少选中一条记录'
    });
  } else {
    _this.$Modal.confirm({
      title: '提示',
      content: '是否确认删除？',
      okText: '确定',
      onOk: () => {
        _this.volist.deleteRows(rows);
      }
    });
  }
}
const generateSealCode = () => {
  const rows = _this.volist.getAllSelectedRows();

  var list = [];
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    list.push(row.sealId)
  }
  _this.$rest.post('/contractSign/generateSealCode', {
    sealIds: JSON.stringify(list),
    contractApplyId: props.contractApplyId
  },undefined,"mid").then(data => {
    if (data > 0) {
      _this.$Message.success('操作成功');
      _this.volist.refresh();
    } else {
      _this.$Message.error('操作失败');
    }
  }).catch(e => {
    _this.$Message.error(e.message);
  });
}
const dataReady = (volist) =>{
  if(props.taskDefKey == 'ContractSignFlow_10'){
    volist.setColumnEncryption('sealCode',false)
  }
}
const render = () => {
  return (<DataTable
      dataFormId="contractsign-ContractSealList"
      formReady={formReady}
      contextPath="mid"
      dataReady={dataReady}
      pageSize={0}
      params={{
        contractApplyId: props.contractApplyId
      }}
  />)
}
</script>

<style lang="less">

</style>
