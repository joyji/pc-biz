<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { Tabs } from '@amix/components';
import CaseInfo from './CaseInfo.vue';
import Maintain from './Maintain.vue';
import Stage from './Stage.vue';
import Fulfil from './Fulfil.vue';
import { ref } from "vue";
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);
const caseInfoRef = ref({});

onUnmounted(() => {
  // 处理在组件卸载时需要清理或取消的逻辑，执行清理工作、取消事件监听、取消异步请求等
  console.log("详情页卸载")
  _this.$flexTabs.refresh(props.param.preId)
});


const addLaw = (d) => {
  const p = {}
  p.caseId = props.param.caseId
  p.stageCode = d.lawsuitStageCode
  p.stageName = d.lawsuitStageName
  _this.$rest.post('/lawsuitcase/addStage', {
    ...p
  }, null, 'after').then((res) => {
    getCaseStage()
    _this.$refresh()
    // const i = state.tabsOptions.findIndex(item => item.key === d.lawsuitStageCode);
    // // 没有该tab 新增 Fulfit：新增阶段是执行阶段
    // i < 0 && d.lawsuitStageCode === 'Fulfit' && addTab({
    //   tab: d.lawsuitStageName,
    //   key: d.lawsuitStageCode,
    //   content: <Fulfil onDelLaw={delLaw} param={{...props.param,stageId:res.data.stageId,stageCode:p.stageCode}} />
    // });
    // // 没有该tab 新增 新增阶段不是执行阶段
    // i < 0 && d.lawsuitStageCode !== 'Fulfit' && addTab({
    //   tab: d.lawsuitStageName,
    //   key: d.lawsuitStageCode,
    //   content: <Stage onAddLaw={addLaw} param={{...props.param,stageId:res.data.stageId,stageCode:p.stageCode}} />
    // });


  }).catch(e => {
    _this.$Notify.error(e.message);
  });

}

const delLaw = (d) => {
  console.log(d)
  const stageId = d.stageId
  _this.$rest.post('/lawsuitcase/delStage', {
    stageId
  }, null, 'after').then((res) => {
    if(res.code==='00000000') {
      console.log("---->>>>>>")
      console.log(d)
      getCaseStage()
      _this.$refresh()
      // removeTab(d.stageCode)
    }else {
      _this.$Message.error(res.msg);
    }
  }).catch(e => {
    _this.$Message.error(e.message);
  });
}

const state = reactive({
  activeKey: '',
  currentCaseStage: '',
  currentCaseStageName: '',
  tabsOptions: [
  ]
});
onMounted(() => {
  getCaseStage()
});

const getCaseStage = () => {
  _this.$rest.post('/lawsuitcase/getCaseStageValue', {
    "caseId": props.param.caseId
  }, null, 'after').then((res) => {
    if (res.data != null && res.data !== undefined) {
      state.currentCaseStage = res.data.caseStage;
      state.currentCaseStageName = res.data.caseStageName;
      genData()
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const genData = async () => {
  initTab();
  // 加载阶段数据
  _this.$rest.post('/lawsuitcase/getStage', {
    "caseId": props.param.caseId
  }, null, 'after').then((res) => {
    res.data.forEach((obj, index) => {
      const i = state.tabsOptions.findIndex(item => item.key === obj.stageCode);
      // 没有该tab 新增 Fulfit：新增阶段是执行阶段
      if (i < 0 && obj.stageCode === 'Fulfit'){
        addTab({
          tab: obj.stageName,
          key: obj.stageCode,
          content: <Fulfil onDelLaw={delLaw} param={{
            ...props.param, stageId: obj.stageId,
            stageCode: obj.stageCode, stageName: obj.stageName,
            currentCaseStage: state.currentCaseStage, currentCaseStageName: state.currentCaseStageName
          }} />
        });
      }
      // 没有该tab 新增 新增阶段不是执行阶段
      if(i < 0 && obj.stageCode !== 'Fulfit'){
        addTab({
          tab: obj.stageName,
          key: obj.stageCode,
          content: <Stage onDelLaw={delLaw} onAddLaw={addLaw} onGetCaseStage={getCaseStage} param={{
            ...props.param, stageId: obj.stageId,
            stageCode: obj.stageCode, stageName: obj.stageName,
            currentCaseStage: state.currentCaseStage, currentCaseStageName: state.currentCaseStageName
          }} />
        });
      }
    })

    console.log(res)
  }).catch(e => {
    _this.$Notify.error(e.message);
  });

  console.log(JSON.stringify(props.param))
}
const getData = () => {
  return caseInfoRef.value.getBaseInfo();
}

const getVoContractList = () => {
  return caseInfoRef.value.getVoContractList();
}


const initTab = () => {
  const caseInfoTable = {
    tab: '案件信息',
    key: 'info',
    content: <CaseInfo ref={caseInfoRef} param={{ ...props.param, currentCaseStage: state.currentCaseStage }} onAddLaw={addLaw} />
  };
  const maintainTable = {
    tab: '保全信息',
    key: 'task',
    content: <Maintain onAddLaw={addLaw} param={{ ...props.param, currentCaseStage: state.currentCaseStage }} />
  };
  state.tabsOptions.push(caseInfoTable);
  state.tabsOptions.push(maintainTable);
}

// 添加tab
const addTab = (option) => {
  const { tabsOptions } = state;
  tabsOptions.push(option);
  nextTick(() => {
    state.activeKey = option.key;

  })
}

// 删除tab
const removeTab = (key) => {
  const { tabsOptions } = state;
  state.tabsOptions = tabsOptions.filter(item => item.key !== key);

  nextTick(() => {
    const index = state.tabsOptions.length
    state.activeKey = state.tabsOptions[index - 1].key;

  })
}

const getCaseId = () => {
  return props.param.caseId;
}

const _render = () => {
  // const tabsOptions = [
  //   {
  //     tab: '案件信息',
  //     key: 'info',
  //     content: <CaseInfo param={{...props.param}} addTab={addTab} removeTab={removeTab} tabsOptions={state.tabsOptions} />
  //   },
  //   {
  //     tab: '保全信息',
  //     key: 'task',
  //     content: <Maintain addTab={addTab} removeTab={removeTab} tabsOptions={state.tabsOptions} />
  //   },
  // ]
  return (
    <div class="contractLedger-tabs-box">
    <div style={{background:'rgb(244, 245, 249)',height:'12px'}}></div>

      <Tabs options={state.tabsOptions} forceRender={true} class="contractLedger-tabs" activeKey={state.activeKey} />
    </div>

  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  getCaseId
})
</script>
<style lang='less' scoped>
.bt {
  margin-top: 10px;
  padding-bottom: 50px;
  text-align: center;
}
:deep(.contractLedger-tabs .ant-tabs-nav) {
  position: fixed;
  width: 100%;
  z-index: 10;
  background:rgb(244, 245, 249) !important;
}
:deep(.contractLedger-tabs .ant-tabs-nav .ant-tabs-nav-wrap) {
  background:#fff !important;
}
:deep(.contractLedger-tabs .ant-tabs-content-holder) {
  margin-top: 40px;
}
</style>