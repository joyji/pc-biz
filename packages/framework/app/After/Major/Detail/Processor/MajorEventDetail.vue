<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { DataTable, Fieldset } from '@amix/components';

const props = defineProps(["param"]);
const state = reactive({
  voInfoMap: {},
  params: {
    custId: null,
    taskId: null,
    taskNo: null,
  },
  showAcceptanceList: true,
});
state.params.taskId = props.param.taskId;
state.params.readOnly = props.param.readOnly;

const _this = getCurrentInstance().proxy;

onMounted(() => { });

const formReadyInfo = (voInfo) => {
  _this.voInfo = voInfo;
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  const followCount = _this.voInfo.getValue('followCount');
  if (followCount > 1) state.params.readOnly = true;
}

const saveAll = () => {
  return new Promise((resolve, reject) => {
    Promise.all(
      Object.values(state.voInfoMap).map((voInfo) =>
        voInfo.saveWithoutValidate(null, state.extParams)
      )
    )
      .then((res) => {
        const voInfoArray = Object.entries(state.voInfoMap);
        for (let i = 0; i < voInfoArray.length && i < res.length; i++) {
          const curVoInfo = voInfoArray[i];
          const data = res[i];
          if (curVoInfo && data) {
            curVoInfo[1].setData(data);
          }
        }
        resolve(res);
      })
      .catch((err) => reject(err));
  });
};

const majorInfoSave = () => {
  return _this.voInfo.saveData();
}

defineExpose({
  saveAll,
  majorInfoSave
});
const render = () => {
  return (
    <Fieldset legend="重大事项信息">
      <DetailInfo
        dataFormId="major-MajorEventDetail"
        params={{ taskId: props.param.taskId }}
        formReady={formReadyInfo}
        dataReady={dataReady}
        reading={state.params.readOnly}
        saveMessageEnable={true}
        contextPath={'after'}
      />
    </Fieldset>
  );
};
</script>
