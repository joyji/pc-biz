<template>
<component :is='render'></component>
</template>
<script setup lang="jsx">
import { Spin, Tooltip } from 'ant-design-vue'
import { Icon, rest } from '..'
import { getComponentLangData } from '../../utils/lang';
import { eventBus } from "@amix/tools";
import { onUnmounted } from 'vue';

const COMPONENT_NAME = 'RoIframe'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  //锚点距离顶部的位置 
  offsetTop: {
    type: Number,
    default: 110
  },
  //是否加载本地内容
  local:{
    type:String
  },
  //允许打开新窗口
  allowNewWindow:{
    type:Boolean
  },
  //嵌入iframe网页的地址
  url: {
    type:String
  },
  //传入的参数
  param: {
    type:Object
  },
  //加载完成后执行的函数
  onLoad: {
    type:Function
  },
  //新窗口标题
  title: {
    type:String
  },
})
const state = reactive({
  spinning: true
})

const _this = getCurrentInstance().proxy
const _height = props.offsetTop
const _tempUrl = props.local
  ? rest.getLocationURL(props.url || props.param.url)
  : rest.getRequestURL(props.url || props.param.url, true,props.param?.contextPath)
_this.id = Math.uuid()

onMounted(() => {
  eventBus.on('WidthChange', calcHeight)
})
onUnmounted(() => {
  eventBus.off('WidthChange', calcHeight)
})
const calcHeight = () => {
  state.clientHeight = `${document.documentElement.clientHeight - _height}px`
}
const _onLoad = () => {
  props.onLoad && props.onLoad(_this.instance)
  state.spinning = false
  state.clientHeight = `${document.documentElement.clientHeight - _height}px`
}
/* eslint-disable */
const openNewWindow = () => {
  _this.$flexTabs.openNewWindowIframe(props.title, _tempUrl);
  return '';
};
const render = () => {
    return (
        <Spin spinning={state.spinning}>
            <div class={`${_prefix}-iframe`}>
                <div class={`${_prefix}-iframe-tool`} style={{ display: _this.allowNewWindow ? '' : 'none' }}>
                    <Tooltip title={getComponentLangData().openNewWindow} placement="topRight">
                      <Icon onClick={openNewWindow} type='export' />
                    </Tooltip>
                </div>
                <iframe
                    ref={instance => _this.instance = instance}
                    width="100%"
                    height={state.clientHeight}
                    scrolling="auto"
                    style={{ border: "solid 1px #DCDCDC" }}
                    src={_tempUrl}
                    onLoad={_onLoad}
                >{ }</iframe>
            </div>
        </Spin>
    );
}
</script>
<style lang="less">
@import url("./style/index.less");
</style>
