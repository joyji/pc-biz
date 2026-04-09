<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import SelectApply from './SelectApply.vue';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const state = reactive({
  caseStageName: '',
  caseStage: ''
})

const formReady = (voList) => {
  _this.voList = voList;

  _this.$rest.post('/lawsuitcase/getCaseStageValue', { "caseId": props.param.caseId }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      if (res.data != null && res.data.caseStageName !== undefined && res.data.caseStageName != null) {
        state.caseStageName = res.data.caseStageName
        state.caseStage = res.data.caseStage
      }
    }
  })

}

const save = () => {
  return new Promise((resolve, reject) => {
    const sRow = _this.voList.getSelectedRow();
    if (sRow) {
      if (checkStage(sRow.lawsuitStageCode)) {
        resolve && resolve(sRow);
      } else {
        _this.$Message.error('当前诉讼阶段为' + state.caseStageName + '，不可新增' + sRow.lawsuitStageName + '阶段。');
      }
    } else {
      _this.$Message.warn('请选择一条数据！');
    }
  });
}

const checkStage = (lawsuitStageCode) => {
  const currentStage = state.caseStage;
  if (currentStage === 'Register') {
    const registerRule = ['Mediate', 'One', 'Fulfit'];
    if (registerRule.includes(lawsuitStageCode)) {
      return true;
    }
  } else if (currentStage === 'Mediate') {
    const mediateRule = ['One', 'Fulfit'];
    if (mediateRule.includes(lawsuitStageCode)) {
      return true;
    }
  } else if (currentStage === 'One') {
    const oneRule = ['Two', 'Again', 'Fulfit'];
    if (oneRule.includes(lawsuitStageCode)) {
      return true;
    }
  } else if (currentStage === 'Two') {
    const twoRule = ['Again', 'Fulfit'];
    if (twoRule.includes(lawsuitStageCode)) {
      return true;
    }
  } else if (currentStage === 'Again') {
    const againRule = ['Fulfit'];
    if (againRule.includes(lawsuitStageCode)) {
      return true;
    }
  }
  return false;
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitcase-selectStage"
      formReady={formReady}
      contextPath="after"
      disableAutoScroll={true}
      pageSize={0}
      canSelect={true}
    />
  )
}

defineExpose({
  save
})
</script>
