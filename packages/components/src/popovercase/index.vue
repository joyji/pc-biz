<template>
  <component :is="renderPopoverCase"></component>
</template>
<script setup lang="jsx">
import {Popover} from 'ant-design-vue';
import {Icon} from '..';
import Safe from './image/Safe.svg';
import success from './image/success.png';
import TimeOut from './image/TimeOut.svg';

const COMPONENT_NAME = 'RoPopoverCase'
defineOptions({
  name: COMPONENT_NAME,
})
const {_prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  data: Object,
  tipIcon: {
    type: String,
    default: 'fa-info-circle'
  },
  placement: String,
  trigger: String
})
const state = reactive({
  data: props.data
})

const getImg = (img) => {
  const obj = {
    Safe: <img src={Safe}/>,
    success: <img src={success}/>,
    TimeOut: <img src={TimeOut}/>
  }
  return obj[img] || <img src={TimeOut}/>
}

const renderPopoverCase = () => {
  const content = (
      Object.keys(state.data).length &&
      <div className={`${_prefix}-popoverCase`}>
        {state.data?.title}
        <div className={`${_prefix}-popoverCase-type`}>
          <span className={`${_prefix}-popoverCase-type-text`}>{state.data?.type}</span>
        </div>
        <br/>
        {state.data?.label}: {state.data?.val} {getImg(state.data?.img)}
      </div>
  )
  return (
      <Popover content={content} placement={props.placement || 'right'} trigger={props.trigger || 'hover'}>
        <Icon type={props.tipIcon} onClick={(e) => {
          e.preventDefault()
        }} style={{color: '#337FFF', marginLeft: '5px', marginRight: '5px'}}/>
      </Popover>
  );
}
</script>
