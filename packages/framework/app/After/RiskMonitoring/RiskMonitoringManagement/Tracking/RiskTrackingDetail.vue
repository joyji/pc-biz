<template>
  <component :is='_renderRiskTracking'></component>
</template>

<script lang="jsx" setup>


const props = defineProps(['param']);
const _this = getCurrentInstance().proxy

onMounted(() => {

})

const state = reactive({
})

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList = voList;
  const data = _this.voList.getData();
  data.forEach(item => {
    if (item.opinionMoniId === props.param.opinionMoniId ){
      _this.voList.setRowStyle(item.opinionMoniId,{background:'#fd0000'})
    }else {
      _this.voList.setRowStyle(item.opinionMoniId,null)
    }
  });
};


const _renderRiskTracking = () => {
  return (
      <div>
        {props.param.dataSource === '企查查' ?
            <Fieldset legend='企查查风险信息'>
              <DataTable
                  dataFormId="riskmonitoring-qccRisk"
                  dataReady={dataReady}
                  params={{identifyCode: props.param.identifyCode,opinionMoniId:props.param.opinionMoniId}}
                  autoScroll={true}
                  majorKey="opinionMoniId"
                  pageSize={10}
                  contextPath="after"
              />
            </Fieldset>
            :
            <Fieldset legend='汇法网风险信息'>
              <DataTable
                  dataFormId="riskmonitoring-hfwRisk"
                  params={{identifyCode: props.param.identifyCode,opinionMoniId:props.param.opinionMoniId}}
                  dataReady={dataReady}
                  autoScroll={true}
                  majorKey="opinionMoniId"
                  pageSize={10}
                  contextPath="after"
              />
            </Fieldset>
        }
      </div>
  )
}
</script>
