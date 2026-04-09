<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['readOnly', 'baseInfoRef', 'startDateChangeInfoRef']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  contractId: '',
  flowId: '',
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  !props.readOnly && _this.voInfo.addButton([{
    name: '生成通知书',
    type: 'primary',
    onClick: generateNotice
  }]);
  // 操作
  !props.readOnly && _this.voInfo.setColumnTemplate('oper', (text, record, i) => {
    return(
      <div>
        <a onClick={()=>down(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'下载'}</a>
        <a onClick={()=>remove(record)} style={{marginLeft: '4px', marginRight: '4px'}}>{'删除'}</a>
      </div>
    )
  });
  // 文件名称
  _this.voInfo.setColumnTemplate('file_name', (text, record, i) => {
    return <a onClick={() => previewPDF(text, record.fileId)}>{text}</a>
  });
}

// 文件预览
const previewPDF = (title, baseFileId) => {
  // 框架的预览方式
  _this.$previewDocument({fileId:baseFileId,fileName:title});
}

// 下载
const down = (record) => {
  _this.$rest.download(`/common/FileOperateController/downloadFileByFileId/${record.fileId}`, 'get', undefined, undefined, undefined, 'config');
}

// 删除
const remove = (record) => {
  _this.$Modal.confirm({
    title: '提示',
    content: '确认删除吗',
    onOk: () => {
      _this.voInfo.deleteRow(record).then((res) => {
        if (!res) {
          _this.$Message.error("删除失败!");
        }
      });
    },
  });
}

// 生成通知书
const generateNotice = () => {
  // 变更后起租日
  const actualStartDateV = props.startDateChangeInfoRef && props.startDateChangeInfoRef.value._this.voInfo.getValue('actualStartDate');
  if (actualStartDateV || !props.startDateChangeInfoRef) {
    _this.$openLoading('生成通知书...');
    const baseInfoVoInfo = props.baseInfoRef.value._this.voInfo;
    const flowIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('flowId'); // 流程编号
    const contractIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('contractId'); // 合同ID
    _this.$rest.get(`/assetchange/generateHireNotice?contractId=${contractIdV}&flowId=${flowIdV}`).then(res => {
      if (res.code === '00000000') {
        // 成功
        _this.voInfo.refresh();
      } else {
        _this.$Message.error(res.message);
      }
      _this.$closeLoading();
    }).catch(error => {
      // 处理异常
      console.log(error);
      _this.$Message.error(error.message);
      _this.$closeLoading();
    });
  } else {
    _this.$Message.error('请录入变更后起租日！');
  }
}

const setIsShow = () => {
  const baseInfoVoInfo = props.baseInfoRef.value && props.baseInfoRef.value._this.voInfo;
  const contractIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('contractId'); // 合同ID
  const flowIdV = baseInfoVoInfo && baseInfoVoInfo.getValue('flowId'); // 流程编号
  state.contractId = contractIdV;
  state.flowId = flowIdV;
}

const render = () => {
  setIsShow()
  return state.flowId && (
    <DataTable
      dataFormId="assetchange-ContractAssetChangeOnhireNoticeList"
      formReady={formReady}
      contextPath="after"
      params={{contractId: state.contractId, flowId: state.flowId}}
    />
  )
}

defineExpose({
  setIsShow
})

</script>
