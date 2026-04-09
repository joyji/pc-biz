<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


const props = defineProps(['param', 'flowId', 'sealId', 'baseInfoRef']);

const _this = getCurrentInstance().proxy;

const state = reactive({
  sealTypeDict: [],
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  // 保存 印章类型 sealType 字典
  state.sealTypeDict = _this.voInfo.getDictItems('sealType');
  // companyName 公司名称
  // 公司为“国耀汇融”时，可选择：公章、法人章、总经理章、合同专用章  公司不为“国耀汇融”时，可选择：公章、法人章、合同专用章
  _this.voInfo.setItemOnChange('companyName', (v) => {
    setSealTypeDict(v);
    _this.voInfo.setValue('sealType', null);
  });
  _this.voInfo.getValue('companyName') && setSealTypeDict(_this.voInfo.getValue('companyName'));
}

const dataReady = () => {
  if (!props.sealId) {
    // 新增时 设置公司名称 默认值
    const baseVoinfo = props.baseInfoRef?.value?._this?.voInfo;
    const lessorNameV = baseVoinfo?.getValue('lessorName');
    const companyDict = _this.voInfo.getDictItems('companyName');
    const getItem = companyDict.filter(item => item.name === lessorNameV);
    if (getItem.length) _this.voInfo.setValue('companyName', getItem[0].code)
  }
}

const setSealTypeDict = (v) => {
  _this.voInfo.setItemDict('sealType',()=>{
    return state.sealTypeDict.filter(item => item.summary.split(',').includes(v));
  })
}

const save = () => {
  return new Promise((resolve, reject) => {
    const p = {flowId: props.flowId};
    if (!props.sealId) p.sealId = '';
    _this.voInfo.saveData(null, p).then(res => {
      const txt = props.sealId ? '修改用印成功！' : '新增用印成功！';
      _this.$Message.success(txt);
      resolve && resolve();
    }).catch(e => {
      if (!e.errorFields) {
        _this.$Message.error(e?.message);
        reject && reject(e);
      }
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId={props.sealId ? 'sealApply-editSealInfo' : 'sealApply-addSealInfo'}
      formReady={formReady}
      dataReady={dataReady}
      saveMessageEnable={false}
      contextPath={'after'}
      params={{ sealId: props.sealId }}
    />
  )
}

defineExpose({
  save,
})
</script>
