<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>

import TaskTodoList from "./TaskTodoList.vue";
import TaskSentList from "./TaskSentList.vue";
import TaskCancelledList from "./TaskCancelledList.vue";
import TaskStatisticsList from './TaskStatisticsList';

const todoList = ref({});
const sentList = ref({});
const cancelledList = ref({});
const statisticsList = ref({});

const state = reactive({
  activeTabKey: '1'
})

const onTabChange = (key) => {
  state.activeTabKey = key
}

const render = () => {
  return (
    <Tabs defaultActiveKey="1" type={"line"} onTabsChange={onTabChange}>
      <TabPane tab="待发送" key="1">
        {state.activeTabKey === '1' ? <TaskTodoList ref={todoList} /> : ''}
      </TabPane>
      <TabPane tab="已发送" key="2">
        {state.activeTabKey === '2' ? <TaskSentList ref={sentList} /> : ''}
      </TabPane>
      <TabPane tab="已取消" key="3">
        {state.activeTabKey === '3' ? <TaskCancelledList ref={cancelledList} /> : ''}
      </TabPane>
      <TabPane tab="发送统计" key="4">
        {state.activeTabKey === '4' ? <TaskStatisticsList ref={statisticsList} /> : ''}
      </TabPane>
    </Tabs>
  );
};
</script>
