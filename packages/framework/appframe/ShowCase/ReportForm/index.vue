<template>
  <component :is='renderReportForm'></component>
</template>
<script lang='jsx' setup>
import SortReport from "./SortReport";
const { proxy } = getCurrentInstance();
const _this = proxy;
const props = defineProps({});
const state = reactive({});
_this.tabsOptions = [
    {
    tab: langData.base.appframe.showCase.simpleStatementsWithButton,
    key: 'simpleCase',
    content: <Iframe url="/ureport/preview?_u=innerfile:base_demo1.ureport.xml" />
    },
    {
    tab: langData.base.appframe.showCase.simpleStatementsWithoutButtons,
    key: 'simpleCase_copy',
    content: <Iframe url="/ureport/preview?_u=innerfile:base_demo1.ureport.xml&_t=0" />
    },
    {
    tab: langData.base.appframe.showCase.classificationOfStatements,
    key: 'simpleCase2',
    content: <SortReport />
    // content: <Iframe url="/ureport/preview?_u=innerfile:base_demo2.ureport.xml"/>
    },
    {
    tab: langData.base.appframe.showCase.crossStatements,
    key: 'simpleCase3',
    content: <Iframe url="/ureport/preview?_u=innerfile:base_demo3.ureport.xml" />
    },
    {
    tab: langData.base.appframe.showCase.graphicalReports,
    key: 'chartCase',
    content: <Iframe url="/ureport/preview?_u=innerfile:demoPerson.ureport.xml" />
    }
]
const renderReportForm = () => {
 return (<div>
        <Tabs options={_this.tabsOptions}/>
      </div>)
}
</script>