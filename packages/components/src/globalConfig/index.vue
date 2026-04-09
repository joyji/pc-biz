<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import { cache } from '@amix/tools';
import { reactive } from 'vue';
const COMPONENT_NAME = 'RoGlobalConfig'
defineOptions({
  name: COMPONENT_NAME,
})

const _this = getCurrentInstance().proxy

const defaultConfig = {
  _prefix: 'ro',
  layoutSize: 'medium',
  encryption: false,
  dataTableAutoSearch: true,
  behaviorAuditEnable: true,
  OpenLoginModal: false,
  OpenLoginModalTime: 6,
  valueNullHolder: '--',
  readingInfoUnderLine: true,
  dataTableNowrap: true,
  layoutLevel: {
    "L":{
      "fontSize":"12px",
      "tableCellPadding":"5px",
      "tableHeadFontSize":"13px",
      "cusFontSizeText":"12px",
      "inputHeightBase":"27px",
      "btnHeight":"26px",
      "btnPadding":"8px",
      "lineHeight":1,
      "menuHeight":"33px",
      "formItemBottom":"-5px",
      "legendBottom":"0"
    },
    "M":{
      "fontSize":"14px",
      "tableCellPadding":"7px",
      "tableHeadFontSize":"15px",
      "cusFontSizeText":"14px",
      "inputHeightBase":"32px",
      "btnHeight":"32px",
      "btnPadding":"15px",
      "lineHeight":1.5,
      "menuHeight":"35px",
      "formItemBottom":0,
      "legendBottom":"5px"
    }
  },
  layoutLevelDefault: "L",
  labelWidth: "142px",
  labelAlign: "right",
  pageStyle: "",
  tabType: 'line',
  buttonPermissionType: "increment"
}
const props = defineProps({
  config: {
    type: Object,
    default: () => {},
    required: true
  }
})
const globalConfig = reactive({
  ...defaultConfig,
  ...props.config
})

watch(globalConfig, (newConfig, oldConfig) => {
  if (Reflect.ownKeys(props.config).length) {
    cache.setCache('configProperties', newConfig)
  }
}, {immediate: true})
provide('GLOBAL_CONFIG', globalConfig);

const render = () => {
  return (
      <>
        {_this.$slots.default()}
      </>
  )
}
</script>


