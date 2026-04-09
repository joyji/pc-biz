<template>
  <component :is="_renderTodoComponents"></component>
</template>

<script lang="jsx" setup>
import {Badge} from "@amix/components"
import EmbedBlock from '../embedblock';

const _this = getCurrentInstance().proxy
const props = defineProps({
  data: {
    type: Object,
    default: null
  },
  date: {
    type: String,
    default: null
  },
  url: String,
})

const state = reactive({
  data: props.data,
  date: props.date
})
watch(
    () => [props.data, props.date],
    ([newData, newDate], [oldData, oldDate]) => {
      if (newData !== oldData || newDate !== oldDate) {
        state.data = newData
        state.date = newDate
      }
    }
)
const _renderTodoComponents = () => {
  if (!state.data) {
    return null
  }
  return (
      <div class={'Calendar-TodoComponents'}>
        <div style={{padding: '5px'}}>
          <Badge status={state.data.type}/>
          <span style={{fontSize: '14px'}}>{state.data.title}</span>
        </div>
        {state.data.content.map((data, index) =>
            <EmbedBlock url={props.url} key={state.data.content + index} data={data} type={state.data.type}
                        param={props} date={state.date} flexTabs={_this.$flexTabs}/>
        )}
      </div>
  )
}
</script>

<style lang="less">
@import url('./less/index.less');
</style>
