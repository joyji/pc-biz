<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractSealListInfo from './ContractSealListInfo';

const props = defineProps(['readOnly', 'baseThis', 'param', 'isHistTaskPage']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  flowId: '',
});
  
const formReady = async (voList) => {
  _this.voList = voList;
  const taskDefKey = props.param.workflowTask.taskDefKey;
  !props.isHistTaskPage && ['ContractTerminate01', 'ContractTerminate02-1', 'ContractTerminate04'].includes(taskDefKey) && _this.voList.addButton([{
    name: '新增',
    type: 'primary',
    onClick: add,
  }, {
    name: '修改',
    selectBind: true,
    onClick: edit,
  }, {
    name: '删除',
    selectBind: true,
    onClick: remove,
  }]);
  !props.isHistTaskPage && taskDefKey === 'ContractTerminate06' && _this.voList.addButton([{
    name: '生成密钥',
    type: 'primary',
    onClick: generateKey,
  }]);
}

const add = () => {
  addOrEdit('add');
}

const edit = () => {
  addOrEdit('edit');
}

// 新增 / 修改
const addOrEdit = (t) => {
  const row = _this.voList.getSelectedRow();
  const id = t === 'add' ? '' : row.sealId;
  const txt = t === 'add' ? '新增' : '修改';
  _this.$openModal(<ContractSealListInfo flowId={state.flowId} sealId={id} baseThis={props.baseThis} />, {
    title: txt,
    defaultButton: true,
    width: '480px',
    onOk: (modal, component, btn) => {
      component.save().then(() => {
        modal.close();
        _this.voList.refresh();
      });
    },
    onCancel: () => {
    }
  });
}

// 删除
const remove = () => {
  const rows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '提示',
    content: '是否确认删除？',
    okText: '确定',
    onOk: () => {
      _this.voList.deleteRows(rows);
    }
  });
}

// 生成密钥
const generateKey = () => {
  _this.voList.getAllData().then((d) => {
    const dataList = d.dataList;
    if (dataList.length === 0) {
      _this.$Message.error("当前没有数据可生成");
      return;
    }
    const noCodeList = dataList.filter(item => !item.sealCode);
    if (noCodeList.length === 0) {
      _this.$Message.error("已生成用印码，请勿重复生成！");
      return;
    }
    _this.$openLoading('正在生成用印码...', 2000);
    _this.voList.invoke('generateSealCode',{
      flowId: state.flowId,
      subject: '提前结束'
    }).then(() => {
      _this.voList.refresh();
      _this.$closeLoading();
    }).catch(e => {
      _this.$closeLoading();
      _this.$Message.error(e.message);
    });
  });
}

const baseReady = () => {
  const baseVoInfo = props.baseThis && props.baseThis?.voInfo;
  const flowIdV = baseVoInfo && baseVoInfo?.getValue('flowId');
  state.flowId = flowIdV;
}

const render = () => {
  baseReady();
  return state.flowId && (
    <DataTable
      dataFormId="sealApply-SealApplyList"
      formReady={formReady}
      params={{ flowId: state.flowId }}
      contextPath="after"
      closeSelection={props.readOnly}
    />
  )
}

defineExpose({
  baseReady
})
</script>
