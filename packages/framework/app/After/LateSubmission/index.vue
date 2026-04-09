<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { Tabs } from "@amix/components";
import LateSubmissionInfo from "./LateSubmissionInfo.vue";
import LateSubmissionTask from "./LateSubmissionTask.vue";

const props = defineProps(['param']);

const _render = () => {
  const tabsOptions = [
    {
      tab: '逾期报送信息',
      key: 'info',
      permissionCode: "D19",
      content: <LateSubmissionInfo param={props.param} />
    },
    {
      tab: '逾期报送任务',
      key: 'task',
      permissionCode: "D20",
      content: <LateSubmissionTask />
    }
  ]
  return (
    <div>
      <Tabs options={tabsOptions} />
    </div>

  )
}
</script>
