<template>
  <component :is="_renderSteps"/>
</template>
<script setup lang="jsx">
import {Spin, Steps} from 'ant-design-vue'
import Button from '../button'
import {eventBus} from "@amix/tools";

const COMPONENT_NAME = 'RoSteps'
defineOptions({
  name: COMPONENT_NAME
})

const {layoutSize, _prefix} = inject('GLOBAL_CONFIG', {})
const Step = Steps.Step
const props = defineProps({
  //当前步骤条位置
  current: {
    type: Number,
    default: 0
  },
  //设置按钮的禁用
  buttonStatus: {
    type: Object,
    default: () => {
    }
  },
  //按钮点击事件
  buttonClick: {
    type: Function
  },
  //步骤条内的每一个步骤
  steps: {
    type: Array,
    default: () => []
  },
  //自定义样式
  style: {
    type: Object,
    default: () => {
    }
  },
  //内容区域距离顶部的偏移量
  offsetTop: {
    type: Number
  },
  // 操作按钮位置
  placement: {
    type: String,
    default: 'center'
  }
})
const state = reactive({
  current: props.current,
  buttonStatus: {...(props.buttonStatus)},
  height: 'auto',
  loading: false
})

const {proxy} = getCurrentInstance()
const _this = proxy
_this.id = Math.uuid()

const instanceRef = ref(null)

const calcHeight = () => {
  state.height = `${document.documentElement.clientHeight - props.offsetTop}px`
}

onMounted(
    () => {
      if (props.offsetTop) {
        calcHeight()
        eventBus.on('WidthChange', calcHeight)
      }
    }
)

watch(() => props.current,
    (newCurrent, oldCurrent) => {
      if (newCurrent !== oldCurrent) {
        state.current = newCurrent
      }
    }
)

onBeforeUnmount(() => {
  if (props.offsetTop) {
    eventBus.off('WidthChange', calcHeight)
  }
})

const _setButtonDisabled = (key, status) => {
  state.buttonStatus = {
    ...state.buttonStatus,
    [key]: status
  }
}
const _setButtonLoading = (value) => {
  state.loading = value;
};
const _renderAnchor = () => {
  _this.$renderAnchor('step', [], '', null, 'left', undefined, undefined);
  state.loading && _setButtonLoading(false);
};
const _next = (cb) => {
  //触发下一步之前，判断当前页面是否加载完成
  if (instanceRef.value?.getPageStatus) {
    const isLoaded = instanceRef.value.getPageStatus();
    if (!isLoaded) {
      return void 0;
    }
  }
  state.current = state.current + 1
  cb && cb(state.current)
  _renderAnchor()
}
const _pre = (cb) => {
  state.current = state.current - 1
  cb && cb(state.current)
  _renderAnchor()
}

const _setStatus = (status) => {
  // wait process finish erro
  state.status = status
}
const getCurrentStepInstance = () => {
  return instanceRef.value
}
const _renderSteps = () => {
  const stepCurrent = props.steps[state.current]
  let classes = '', size = 'default';
  if (layoutSize === 'small') {
    size = 'small';
  } else {
    classes = `${_prefix}-steps-size`;
  }
  return (
      <Spin spinning={state.loading} style={{
        position: 'fixed',
        top: '20%'
      }}>
        <div class={`${_prefix}-steps`}>
          <div className={`${_prefix}-steps-header`}>
            <Steps current={state.current} status={state.status} style={props.style} size={size} class={classes}>
              {props.steps.map(item => <Step key={item.title} title={item.title}/>)}
            </Steps>
            <div class={`${_prefix}-steps-buttons ${_prefix}-steps-buttons-${props.placement}`}>
              {((stepCurrent && stepCurrent.buttons) || []).map(item =>
                  (<Button
                      disabled={state.buttonStatus[item.key]}
                      type={item.type}
                      key={item.key}
                      onClick={() => props.buttonClick(item.key,
                          {
                            next: _next,
                            pre: _pre,
                            setStatus: _setStatus,
                            setButtonDisabled: _setButtonDisabled,
                            setButtonLoading: _setButtonLoading
                          }, instanceRef.value)}
                      icon={item.icon}
                  >{item.name}</Button>))}
            </div>
          </div>
          <div class={`${_prefix}-steps-content`} style={{height: state.height, overflow: 'auto'}}>
            {
              stepCurrent && stepCurrent.content &&
              <stepCurrent.content
                  key={stepCurrent.key}
                  ref={instanceRef}
              />
            }
          </div>
        </div>
      </Spin>)
}
defineExpose({getCurrentStepInstance, instanceRef})
</script>
<style lang="less">
@import url('./style/index.less');
</style>
