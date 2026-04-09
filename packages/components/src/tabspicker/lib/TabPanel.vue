<template>
    <component :is="renderTabPanel"/>
</template>

<script setup lang="jsx">
import { watch } from 'vue';
import { Icon } from '../../index'
import classnames from 'classnames';
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  activeKey: String,
  panels: {
    type: Array,
    default: () => []
  },
  switchTabs: Function
})
const state = reactive({
  count: 0,
  disabledL: false,
  disabledR: false,
  scrollView: 'none',
  panel: props.panels
})
const panelRef = ref(null)
const panelListRef = ref(null)
const panelCtaRef = ref(null)

watch(() => props.panels, (panels) => {
  state.panel = panels
}, { deep: true })

onMounted(() => {
  if (panelListRef.value.offsetWidth > panelRef.value.offsetWidth) {
    state.scrollView = 'show'
  }
  state.disabledL = true
})
const moveView = (left) => {
  if (left) {
    state.disabledR = false
    const moveX = state.count < -240 ? 240 : -state.count
    if (moveX !== 240) {
      state.disabledL = true
    }
    return state.count + moveX
  }
  if (!left) {
    state.disabledL = false
    const surplus = state.count + panelListRef.value.offsetWidth - panelCtaRef.value.offsetWidth
    const moveX = surplus > 240 ? 240 : surplus
    if (moveX !== 240) {
      state.disabledR = true
    }
    return state.count - moveX
  }
}
const setCount = (count) => {
  state.count = count
}
const renderTabPanel = () => {
  return (
        <div class={`${_prefix}-tabspicker-panel`} ref={panelRef}>
            <Icon
                type='left-circle'
                disable={state.disabledL}
                style={{ display: state.scrollView !== 'none' ? 'inline-block' : 'none' }}
                class={`${_prefix}-tabspicker-panel-left ${_prefix}-tabspicker-panel-icon${state.disabledL}`}
                onClick={() => setCount(moveView(true))}
            />
            <div
                style={{ width: state.scrollView !== 'none' ? '85%' : '100%' }}
                class={`${_prefix}-tabspicker-panel-cta`}
                ref={panelCtaRef}
            >
                <div
                    style={{ transform: `translateX(${state.count}px)` }}
                    class={`${_prefix}-tabspicker-panel-cta-list`}
                    ref={panelListRef}
                >
                    {state.panel.map((item, index) => {
                      return (
                            <span
                                key={item.key}
                                class={classnames({
                                  [`${_prefix}-tabspicker-header-item`]: true,
                                  [`${_prefix}-tabspicker-header-active`]: props.activeKey === item.key
                                })}
                            >
                                <span
                                    class={classnames({
                                      [`${_prefix}-tabspicker-tabItem`]: true,
                                      [`${_prefix}-tabspicker-active`]: props.activeKey === item.key
                                    })}
                                    onClick={() => props.switchTabs && props.switchTabs(item.key)}
                                >
                                    {item.title}

                                </span>
                                <span class={classnames({ [`${_prefix}-tabspicker-divider`]: index !== 0 })}/>
                            </span>
                      )
                    })}
                </div>
            </div>
            <Icon
                type='right-circle'
                disable={state.disabledR}
                style={{ display: state.scrollView !== 'none' ? 'inline-block' : 'none' }}
                class={`${_prefix}-tabspicker-panel-right ${_prefix}-tabspicker-panel-icon${state.disabledR}`}
                onClick={() => setCount(moveView(false))}
            />
        </div>
  )
}
</script>

<style lang="less">

</style>
