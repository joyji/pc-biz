<template>
    <component :is="_renderDownLoad"/>
</template>
<script setup lang="jsx">
import { getComponentLangData } from '../../utils/lang';
import { Button, Icon, rest } from '../index'
import { getButtonPermissions } from '../../utils/permissions';

const COMPONENT_NAME = 'RoDownload'
defineOptions({
  name: COMPONENT_NAME,
})
const attrs = useAttrs()
const props = defineProps({
  //下载文件请求方式
  type: {
    type: String,
    default: 'get'
  },
  //下载文件时需要的参数
  params: {
    type: Object,
    default: () => {}
  },
  //发到后台的文件参数名，下载按钮名(在buttonType值是’a’有效)
  name: {
    type:String
  },
  //下载前判断是否有文件可下载
  beforeDownload: {
    type:Function
  },
  //必选参数, 下载地址
  action: {
    type:String
  },
  //下载按钮类型
  buttonType: {
    type:String
  },
  //是否禁用下载按钮
  disabled: {
    type:Boolean,
    default: false
  },
  contextPath:{
    type:String,
  },
  permissionCode:{
    type:String
  }
})
const _downLoad = () => {
  if (!props.beforeDownload) {
    rest.download(props.action, props.type, props.params,undefined,undefined,props.contextPath)
  } else {
    const result = props.beforeDownload()
    if (Object.prototype.toString.call(result) === '[object Promise]') {
      result.then((res) => {
        if (res.action) {
          rest.download(res.action, props.type, props.params,undefined,undefined,props.contextPath)
        } else {
          rest.download(props.action, props.type, props.params,undefined,undefined,props.contextPath)
        }
      })
    } else if (result !== false) {
      rest.download(props.action, props.type, props.params,undefined,undefined,props.contextPath)
    }
  }
}
const _renderDownLoad = () => {
  if(props.permissionCode){
    if(!getButtonPermissions([],props.permissionCode)){
      return null;
    }
  }
  if (props.buttonType === 'link') {
    return (
        <span>
          <a
            onClick={!props.disabled && _downLoad}
            class={props.disabled ? 'download-a-disable' : 'download-a'}
          >
            {props.name || getComponentLangData().download}
          </a>
        </span>
    )
  }
  return (
      <span>
        {
          props.buttonType && props.buttonType === 'a'
            ? (
              <Icon onClick={e => _downLoad(e)} style={{ whiteSpace: 'nowrap' }} disable={props.disabled} type="Icon-Btn-Download-4"/>
              )
            : (
              <Button {...attrs} disabled={props.disabled} onClick={e => _downLoad(e)}>
                <Icon disable={props.disabled} type="Icon-Btn-Download-4"/>{props.name}
              </Button>
              )
        }
      </span>
  )
}
defineExpose({_downLoad})
</script>
<style lang="less">

</style>
