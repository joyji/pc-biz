<template>
  <component :is='renderSortReport'></component>
</template>
<script lang='jsx' setup>
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({
    report:null
});
const _searchOnclick =() => {
    let eduName = $("#search-input").val();
    let s_url = "/ureport/preview?_u=innerfile:base_demo2.ureport.xml&eduName="+eduName;
    state.report = <Iframe key={s_url} url={s_url}/>;
}
const renderSortReport = () => {
 return (<div>
        <div style={{marginBottom:'5px'}} id="search-area">
          <Input style={{marginLeft:'5px'}} id="search-input" placeholder={langData.base.appframe.showCase.searchByRecordOfFormalSchooling}/>
          <Button id="rep-search-btn" type={'primary'} onClick={_searchOnclick}
          style={{margin:"0 5px"}}
          >{langData.base.appframe.showCase.search}</Button>
        </div>
        {state.report}
      </div>)
}
</script>
<style lang='css'>
 @import url('./reportForm.css');
</style>