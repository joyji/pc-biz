<template>
  <component :is="_renderRestDownload"/>
</template>
<script setup lang="jsx">
import Notify from '..'
import { cache } from "@amix/tools"
import { getRequestURL } from '../rest'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoRestDownLoad'
defineOptions({
  name: COMPONENT_NAME
})

const props = defineProps({
  //下载文件请求参数
  param: {
    type: Object,
    default: () => {}
  },
  //下载文件请求地址
  url: {
    type:String
  },
  //下载文件请求方式
  type: {
    type:String
  },
  //下载出错时需要移除的dom
  removeDom: {
    type:Function
  }
})
const { proxy } = getCurrentInstance()
const _this = proxy
_this.uuid = Math.uuid()
onMounted(() => {
  const form = document.getElementById(_this.uuid)
  if (form) {
    form.submit()
    form.parentNode.removeChild(form)
  }
})

const _onLoad = () => {
  Notify.error(getComponentLangData().downloadFailed)
  props.removeDom && props.removeDom()
}
const renderHiddenInput = (param, type) => {
  return Object.keys(param).map((p) => {
    // 如果value是一个数组则需要渲染两遍
    if (Array.isArray(param[p]) && type.toLocaleLowerCase() === 'get') {
      return (<div key={p}>
            {
              param[p].map((f, i) => (<input key={`${p}_${i}`} name={p} value={param[p][i]} readOnly/>)) // eslint-disable-line
            }
          </div>)
    }
    return <input key={p} name={p} value={param[p]} readOnly/>
  })
}
const _renderRestDownload = () => {
  const session = 'X-SESSION-TOKEN'
  return (
      <iframe
        style={{ display: 'none' }}
        title={_this.uuid}
        name={_this.uuid}
        onLoad={_onLoad}
      >
        <form
          id={_this.uuid}
          action={getRequestURL(props.url)}
          method={props.type}
          target={_this.uuid}
        >
          {
           renderHiddenInput({ ...props.param, [session]: cache.getSessionId() }, props.type)
          }
        </form>
      </iframe>
  )
}
</script>
<style lang="less">

</style>
