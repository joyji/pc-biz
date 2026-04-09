<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import MajorListAllTask from './MajorListAllTask';
import MajorListInProcess from './MajorListInProcess';

const _this  = getCurrentInstance().proxy;

const props = defineProps({param:Object});

const render = () => {
  return (<Tabs defaultActiveKey="1" type={'line'}>
        <TabPane tab="处理中" key="1" permissionCode = 'D21'>
          <MajorListInProcess param={props.param}/>
        </TabPane>
        <TabPane tab="全部任务" key="2" permissionCode = 'D22'>
          <MajorListAllTask />
        </TabPane>
      </Tabs>)
}
</script>
