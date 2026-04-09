<template>
    <component :is='_renderFooter'/>
</template>

<script setup lang="jsx">
import { Layout } from 'ant-design-vue'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoFooter'
defineOptions({
  name: COMPONENT_NAME,
})

const { Footer } = Layout
const props = defineProps({
  footerText: String
})
const _renderFooter = () => {
  const footerText = props.footerText || `©2022-${new Date().getFullYear()}${getComponentLangData().amarsoft}`
  return (
          <Footer class="footer">{footerText}</Footer>
  )
}

</script>

<style lang="less">
 @import url('./index.less');
</style>
