<template>
  <config-provider :locale="lang[I18N.lang]" :render-empty="_renderEmpty">
    <a-table :="attrs" :pagination="props.pagination"
    >
      <template v-for="(_, slotName) in $slots" v-slot:[slotName]="slotProps">
        <slot :name="slotName" v-bind="slotProps"/>
      </template>
    </a-table>
  </config-provider>
</template>
<script setup lang="jsx">
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import en from 'ant-design-vue/es/locale/en_US'
import {I18N} from "@amix/tools"

const lang = {zhCN, en}
const attrs = useAttrs()
const props = defineProps({
  renderEmpty: {
    type: String,
    default: <div>暂无数据</div>
  },
  pagination: [Object, Boolean],
})
const state = reactive({
  renderEmpty: props.renderEmpty
})
watch(() => props.renderEmpty, (empty) => {
  state.renderEmpty = empty
})
const _renderEmpty = () => {
  return state.renderEmpty
}
</script>
<style>

</style>
