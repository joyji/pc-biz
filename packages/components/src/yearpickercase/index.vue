<template>
    <component :is="_renderYearPickerCase" />
</template>
<script setup lang="jsx">
import { Icon } from '..'
import List from './List'

const COMPONENT_NAME = 'RoYearPickerCase'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  disabled: Array,
  style: Object,
  range: Number,
  defaultValue: Number,
  callback: Function
})

const state = reactive({
  isShow: false,
  selectYear: props.defaultValue ? props.defaultValue : new Date().getFullYear(),
  years: [], // 当前年的数据列表
  isFirst: true, // 是否是第一次点击输入框，用来显示是 选中的值，还是显示请输入年份，默认显示请输入
  isShowCloseIcon: false // 判断是否显示关闭图标，默认为false
})

watch(
  () => props.defaultValue,
  (newDefaultValue, oldDefaultValue) => {
    if (newDefaultValue !== oldDefaultValue) {
      state.selectYear = newDefaultValue || new Date().getFullYear()
    }
  }
)

onMounted(() => {
  document.addEventListener(
    'click',
    function (e) {
      const clsName = e.target.className
      // console.log(e.target.compareDocumentPosition(document.getElementsByClassName('ro-calendar-container')))
      // 判断是否是字符串
      if (
        typeof clsName === 'string' &&
          !clsName.includes('calendar') &&
          e.target.tagName !== 'BUTTON' &&
          state.isShow
      ) {
        hide()
      }
    },
    false
  )
})

// 获取年份范围数组
const getYearsArr = (start, end) => {
  const arr = []
  for (let i = start; i <= end; i++) {
    arr.push(Number(i))
  }
  state.years = arr
  state.isShow = true
}
// 获取新的年份
const getRange = (type) => {
  let range = Number(props.range)
  range = range || 12
  // 拿到第一个
  const start = Number(state.years[0])
  // 拿到最后一个
  const end = Number(state.years[state.years.length - 1])
  let newStart = 0
  let newEnd = 0
  if (type === 'prev') {
    newStart = parseInt(start - range)
    newEnd = parseInt(end - range)
  }
  if (type === 'next') {
    newStart = parseInt(start + range)
    newEnd = parseInt(end + range)
  }
  getYearsArr(newStart, newEnd)
}

// 初始化数据
const initData = (range, selectstValue) => {
  // 初始化数据时要给出当前页的数组
  range = range || 12
  // defaultValue = defaultValue ? defaultValue : null
  const year = selectstValue - 1970
  const curr = year % range // 50 % 9 = 5
  const startYear = selectstValue - curr // 2020 - 5 = 2015
  const endYear = selectstValue + range - 1 - curr // 2020 + 9 -1 - 5 = 2023
  getYearsArr(startYear, endYear)
}

// 显示日历年组件
const show = () => {
  const range = props.range ? props.range : 12
  initData(range, state.selectYear)
}
// 隐藏日期年组件
const hide = () => {
  state.isShow = false
}
const prev = () => {
  if (state.years[0] <= 1970) {
    return
  }
  getRange('prev')
}
const next = () => {
  getRange('next')
}

// 选中某一年
const selects = (e) => {
  const val = Number(e.target.value)
  hide()
  state.selectYear = val
  state.isFirst = false
  props.callback && props.callback(val) // 回调选中的数据
}
const close = (e) => {
  state.isFirst = true
  state.isShowCloseIcon = false
}
const enter = () => {
  if (!state.isFirst) {
    state.isShowCloseIcon = true
  }
}
const leave = () => {
  if (!state.isFirst && state.isShowCloseIcon) {
      state.isShowCloseIcon = false
  }
}

const _renderYearPickerCase = () => {
  // 聚焦时isshow为true，拿到当前选中的值，初始化数据，给出年数组
  return (
      <div class={`${_prefix}-calendar`} style={props.style}>
        <div
          class={`${_prefix}-calendar-input`}
          onMouseenter={enter}
          onMouseleave={leave}
        >
          <input
            class={`${_prefix}-calendar-value`}
            placeholder="请选择年份"
            onFocus={show}
            value={state.isFirst ? '' : state.selectYear}
            readOnly
          />
          {!state.isShowCloseIcon
            ? (
            <Icon type="Icon-Form-DatePicker-Nomal1" class="calendar-icon" />
              )
            : (
            <Icon
              type="close-circle"
              onClick={close}
              theme="filled"
              class="calendar-icon"
            />
              )}
        </div>

        {state.isShow
          ? (
          <List
            data={state.years}
            value={state.selectYear}
            prev={prev}
            next={next}
            cback={selects}
            disabled={props.disabled}
          />
            )
          : null}
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
