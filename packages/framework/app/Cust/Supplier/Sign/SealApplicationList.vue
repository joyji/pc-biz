<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import SealApplicationInfo from './SealApplicationInfo.vue';
import {Fieldset} from "@amix/components";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  suppCoopSignId: String,
  taskDefKey: String,
  getValue:Function,
  refresh:Function,
  readOnly : Boolean
})

const formReady = (volist) => {
  _this.volist = volist;
  if (!props.readOnly){
    if (props.taskDefKey === 'CooperationSignFlow_01' || props.taskDefKey === 'CooperationSignFlow_08' || props.taskDefKey === 'CooperationSignFlow_09'){
      volist.addButton([{
            name: '新增',
            type: 'primary',
            onClick: openAddSeal
          }, {
            name: '修改',
            type: 'primary',
            onClick: openModifySeal
          }, {
            name: '删除',
            type: 'primary',
            onClick: removeSeal
          }]
      )
      if(props.taskDefKey === 'CooperationSignFlow_09') {
        volist.addButton([{
          name: '生成用印密钥',
          type: 'primary',
          onClick: generateSealCode
        }])
      }
    }
  }
};

const openAddSeal = () => {
  _this.$openModal(<SealApplicationInfo suppCoopSignId={props.suppCoopSignId}/>, {
    title: '新增',
    defaultButton: true,
    width: '600px',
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
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Message.warn('请至少选中一条记录');
    return;
  } else if (rows.length > 1) {
    _this.$Message.warn('只能选择修改一条记录');
    return;
  }
  const row = rows[0]
  _this.$openModal(<SealApplicationInfo sealId={row.sealId}  suppCoopSignId={props.suppCoopSignId}/>, {
    title: '修改',
    defaultButton: true,
    width: '600px',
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
    _this.$Message.warn('请至少选中一条记录');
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
  if (rows.length === 0) {
    _this.$Message.warn('请至少选中一条记录');
  } else {
    const rows = _this.volist.getAllSelectedRows();
    const sealIds = rows.map(item => item.sealId);
    _this.volist.invoke('generateSealCode',{
      sealIds : sealIds,
      suppCoopSignId : props.suppCoopSignId
    }).then(() => {
      _this.volist.refresh();
    }).catch(e => {
      _this.$Message.error(e.message);
    });
  }
}

const render = () => {
  return (
    <Fieldset legend="用印申请">
      <DataTable
      dataFormId="supplier-SealApplicationList"
      formReady={formReady}
      selectionType="multiple"
      contextPath={'cust'}
      showPagination={false}
      params={{
        suppCoopSignId: props.suppCoopSignId
      }}
      />
    </Fieldset>
  )
}
</script>

<style lang="less">

</style>
