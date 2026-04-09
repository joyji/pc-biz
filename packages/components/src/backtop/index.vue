<template>
    <component :is="_renderBackTop"/>
</template>

<script setup lang="jsx">
import { BackTop, Tooltip } from 'ant-design-vue'
import { Icon } from '..'

const COMPONENT_NAME = 'RoBackTop'
defineOptions({
  name: COMPONENT_NAME,
})

const defaultStyle = {
  height: '40px',
  width: '40px',
  lineHeight: '40px',
  borderRadius: '5px',
  color: '#8590a6',
  fontSize: '30px',
  backgrounColor: '#fff',
  boxShadow: '0 1px 3px rgb(18 18 18 / 10%)'
}

const props = defineProps({
  //滚动高度达到此参数值才出现 BackTop
  visibilityHeight:{
    type: String
  },
  //自定义样式 
  style: {
    type:Object},
//按钮类型选项
  type: {
    type:String
  } ,
  //设置需要监听其滚动事件的元素，值为一个返回对应 DOM 元素的函数
  target: {
    type:Function
  },
  onClick: {
    type:Function
  }
})

const innerOnClick = () => {
  console.log('onclick')
}

const _renderBackTop = () => {
  return (
            <div id="backtop">
            <BackTop
             visibilityHeight={ props.visibilityHeight || '100px'}
             target={props.target}
             onClick={ props.onClick || innerOnClick}
             >
                <Tooltip placement="left" title="回到顶部" arrowPointAtCenter>
                    <div>
                        <Icon type={props.type || 'up'} style={props.style || defaultStyle}/>
                    </div>
                </Tooltip>
            </BackTop>
            </div>
  )
}
</script>

<style lang="less">

</style>
