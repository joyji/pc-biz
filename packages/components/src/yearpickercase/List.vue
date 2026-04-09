<template>
  <component :is="_renderList" />
</template>
<script setup lang="jsx">
import { Icon } from '..'
const { _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  value: Number,
  prev: Function,
  next: Function,
  cback: Function,
  disabled: Array,
  data: Array
})

const state = reactive({
  yearsArr: []
})

onMounted(() => {
  const year = []
  for (let i = 0; i < props.data.length; i++) {
    year.push({ number: props.data[i], disabled: false })
  }
  state.yearsArr = year
  console.log(state.yearsArr)
  if (props.disabled) {
    rangeYear(props.disabled[0], props.disabled[1])
  }
})

const rangeYear = (startYear, endYear) => {
  const startValue = Number(startYear)
  const endValue = Number(endYear)
  const oldyearsArr = state.yearsArr
  const years = []
  for (let i = 0; i < oldyearsArr.length; i++) {
    years.push(oldyearsArr[i].number)
  }

  if (years.includes(startValue) && years.includes(endValue)) {
    for (let i = 0; i < years.indexOf(startValue); i++) {
      oldyearsArr[i].disabled = true
    }

    for (let i = years.indexOf(endValue) + 1; i < years.length; i++) {
      oldyearsArr[i].disabled = true
    }
  } else if (years.includes(startValue)) {
    for (let i = 0; i < years.indexOf(startValue); i++) {
      oldyearsArr[i].disabled = true
    }
  } else if (years[years.length - 1] < startValue) {
    // 判断年数组的最大值 小于 开始年份 整个年数组禁用
    for (let i = 0; i < years.length; i++) {
      oldyearsArr[i].disabled = true
    }
  } else if (years.includes(endValue)) {
    for (let i = years.indexOf(endValue) + 1; i < years.length; i++) {
      oldyearsArr[i].disabled = true
    }
  } else if (years[0] > endValue) {
    for (let i = 0; i < years.length; i++) {
      oldyearsArr[i].disabled = true
    }
  }
  state.yearsArr = oldyearsArr
}

watch(
  () => props.data,
  (newData, oldData) => {
    const year = []
    for (let i = 0; i < newData.length; i++) {
      year.push({ number: newData[i], disabled: false })
    }
    state.yearsArr = year
    console.log(state.yearsArr)
    rangeYear(props.disabled[0], props.disabled[1])
  }
)

const _renderList = () => {
  console.log(props.yearsArr)
  return (
      <div class={`${_prefix}-calendar-container`}>
        <div class={`${_prefix}-calendar-head`}>
          <Icon
            type="double-left"
            class="arrow calendar-prevBtn"
            onClick={props.prev}
          />
          <span class={`${_prefix}-calendar-currentYear`}>{props.value}</span>
          <Icon
            type="double-right"
            class="arrow calendar-nextBtn"
            onClick={props.next}
          />
        </div>
        <div class={`${_prefix}-calendar-body`}>
          <ul class={`${_prefix}-calendar-body-ul`}>
            {state.yearsArr.map((item, index) => (
              <li
                key={index}
                title={item.number}
                class={
                  item.number === props.value
                    ? `${_prefix}-calendar-body-ul-li selectedYear`
                    : `${_prefix}-calendar-body-ul-li`
                }
              >
                <button disabled={item.disabled} class={item.disabled ? 'disabledStyle' : ''} onClick={props.cback} value={item.number} >
                  {item.number}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
  )
}
</script>
<style lang="less">
  @import url('./style/index.less');
</style>
