<template>
    <component :is='render'/>
</template>

<script setup lang="jsx">
import { Tooltip } from 'ant-design-vue'
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoMileStone'
defineOptions({
  name: COMPONENT_NAME,
})

const { proxy } = getCurrentInstance()
const _this = proxy
_this.btnState = false
const props = defineProps({
  dataSource: Array,
  handleClick: Function
})

const _structData = (value) => {
  let btnState = false
  const result = value.map((item) => {
    if (item.children) {
      const status = []
      btnState = true
      item.children.forEach((it) => {
        status.push({
          key: it.value.serialNo,
          itemName: it.value.itemName,
          status: it.value.status
        })
      })
      return { ...item, status }
    }
    return item
  })
  _this.btnState = btnState
  return result
}

const state = {
  dataSource: _structData(props.dataSource) || [],
  toggle: false
}
watch(() => props.dataSource,
  (newDataSource, oldDataSource) => {
    if (newDataSource !== oldDataSource) {
      state.dataSource = _structData(newDataSource)
    }
  }
)

const _getThemConfig = (value) => {
  const status = value.map(item => item.value.status)
  if (status.includes('doing')) {
    return 'doing'
  } else if (status.includes('init')) {
    return 'init'
  }
  return ' done'
}

const _handleToggle = () => {
  state.toggle = !state.toggle
}

const _handleLiClick = (value, flag) => {
  if (!flag) {
    props.handleClick && props.handleClick(value)
  }
}

const _renderMilestone = () => {
  if (!state.dataSource.length > 0) {
    return null
  }
  return state.dataSource.map((groups, index) => {
    const lineState = index === 0 ? 'unline' : 'line'
    const childData = groups.children
    const titleState = childData ? _getThemConfig(groups.children) : groups.value.status
    return (
        <div key={groups.value.sortCode} class='milestone-container-box-groups'>
          <div class={`milestone-container-box-groups-${lineState} milestone-container-box-groups-${titleState}`}>
            <span class={`milestone-container-box-groups-${lineState}-arrow milestone-container-box-groups-${titleState}-arrow`}/>
          </div>
          <div class={`milestone-container-box-groups-header milestone-container-box-groups-${titleState}`}>
            <span class='milestone-container-box-groups-header-circle'>
              <span class={`milestone-container-box-groups-header-circle-inner milestone-container-box-groups-header-circle-${titleState}`}>
                {titleState !== ' FINISHED' ? index + 1 : null}
              </span>
            </span>
            <span class='milestone-container-box-groups-header-title'>
              <span
                class={`milestone-container-box-groups-header-title-text milestone-container-box-groups-header-title-${titleState !== ' FINISHED' ? 'untext' : ''}`}
                onClick={() => _handleLiClick(groups.value, titleState !== ' FINISHED')}
              >{groups.value.itemName}</span>
            </span>
          </div>
          <ul class='milestone-container-box-groups-ul'>
            {
              childData
                ? !state.toggle
                    ? childData.map((group, num) => {
                      const point = group.value.status
                      const vline = num + 1 === childData.length ? 'unVline' : 'vline'
                      return (
                      <li
                        key={group.value.sortCode}
                        class={`milestone-container-box-groups-ul-li milestone-container-box-groups-ul-lih${titleState}`}
                        onClick={() => _handleLiClick(group.value, point !== ' done')}
                      >
                        <span class={`milestone-container-box-groups-ul-li-${point} milestone-container-box-groups-ul-li-flag`}>
                        <span class={`milestone-container-box-groups-ul-li-flag-${vline}`}/>
                        </span>
                        <span>{group.value.itemName}</span>
                      </li>
                      )
                    })
                    : <li class='milestone-container-box-groups-ul-offli'>
                  {groups.status.map((item) => {
                    return (
                      <Tooltip key={item.key} title={item.itemName} placement='bottom'>
                        <span key={item.key} class={`milestone-container-box-groups-ul-offli-point milestone-container-box-groups-ul-offli-off${item.status}`}/>
                      </Tooltip>
                    )
                  })}
                </li>
                : <li class='milestone-container-box-groups-ul-single'>{groups.value.finishDate && groups.value.finishDate}</li>
            }
          </ul>
        </div>
    )
  })
}
const render = () => {
  const tooltip = state.dataSource.length > 0 ? 'show' : 'hidden'
  return (
      <div class='milestone-container'>
        {/* <span class={`milestone-container-btn${_this.btnState}`}><Button onClick={_handleToggle}>Toggle</Button></span> */}
        <div class={`milestone-container-tooltip milestone-container-tip${tooltip}`}>
          <span class='milestone-container-tooltip-doing'>{getComponentLangData().ongoing}</span>
          <span class='milestone-container-tooltip-done'>{getComponentLangData().completed}</span>
          <span class='milestone-container-tooltip-init'>{getComponentLangData().unStart}</span>
        </div>
        <div class='milestone-container-box'>{_renderMilestone()}</div>
      </div>
  )
}
</script>

<style lang="less">
   @import url('./style/index.less');
</style>
