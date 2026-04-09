<template>
  <component :is="renderBookKeeper"/>
</template>
<script lang="jsx" setup>
import {Tabs} from "@amix/components";
import FiscEventTriggerTab from './FiscEventTriggerTab';
import EventLogList from './EventLogList';
import BookList from './BookList';
import {reactive} from 'vue';


let _this  = getCurrentInstance().proxy

const state = reactive({
  planName: null
})
_this.tabsOptions = [
  {

    tab: langData.base.appframe.showCase.accountEventTriggers,
    key: 'investPlanInfo',
    content: <FiscEventTriggerTab/>
  },
  {

    tab: langData.base.appframe.showCase.eventLog,
    key: 'roleToPrivilegeList',
    content: <EventLogList/>
  },
  {

    tab: langData.base.appframe.showCase.DataSet,
    key: 'financialInformation',
    content: <BookList/>
  }
]
const renderBookKeeper = () => {
  return (
      <div>
        <Tabs type='line' style={{color: '#9fa1a3'}} options={_this.tabsOptions}/>
      </div>
  );
}
</script>
