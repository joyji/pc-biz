<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { Tabs } from "@amix/components";
import brandDealerList from "./BrandDealerList.vue"
import dealerAuthRecord from "./DealerAuthRecord.vue"

const props = defineProps(['param']);

const _render = () => {
  const tabsOptions = [
    {
      tab: '品牌经销商台账',
      key: 'info',
      content: <brandDealerList param={props.param}/>
    },
    {
      tab: '授权流程记录',
      key: 'task',
      content: <dealerAuthRecord params={{...props}}/>
    }
  ]
  return (
    <div>
      <Tabs options={tabsOptions} />
    </div>
  )
}
</script>
