<template>
    <component :is="render"></component>
</template>
  
<script setup lang="jsx">
    
    import { onMounted } from "vue";
import HfRiskInfo from "../hf/HfRiskInfo.vue"; 

    
    const props = defineProps(["param", "readOnly","cust"]);
    console.log("props", props);
   
    const state = reactive({
  tabsOptions: [
     
  ],
});
onMounted(()=>{
  props.cust.map((info,index)=>{
        const tabInfo= {
      tab:info.customerName,
      key: info.customerName,
      content: <HfRiskInfo custId={info.customerId} custName={info.customerName} idNo={info.certNo}  relaReportId={info.reportId}
/>,
    };
        state.tabsOptions.push(tabInfo)
    })
})


const render = () => {
  const { tabsOptions } = state;
  if (!tabsOptions) return <div />
  return <Tabs options={tabsOptions} forceRender={false}></Tabs>
}
</script>
<style lang="less"></style>
  