<template>
  <component :is='render'></component>
</template>
<script setup lang="jsx">
import { Card, Skeleton, Tooltip } from 'ant-design-vue'
import Icon from '../icon'
import { watch,onUnmounted } from 'vue';

const COMPONENT_NAME = 'RoFieldSet'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  //标题
  legend: {
    type:String
  },
  //标题必填时的样式效果
  titleRequire: {
    type:Boolean
  },
  //页签标题列表
  tabList: {
    type: Array,
    default: () => []
  },
  //卡片内容
  children: {
    type:Object
  },
  //是否可以控制展开
  showArrow: {
    type: Boolean,
    default: true
  },
  //是否展开
  expanded: {
    type: Boolean,
    default: true
  },
  //是否使用卡片效果
  noCard: {
    type:Boolean
  },
  //是否控制卡片与屏幕高度保持一致
  cardHeightScreen: {
    type:Boolean
  },
  enableButtonBar: {
    type:Boolean
  },
  //使用tabList时初始化选中页签的key
  defaultActiveTabKey: {
    type:String
  },
  tips:{
    type:String
  },
  lazy:{
    type:Boolean,
    default:false,
  }
})
let insThis = {}
const state = reactive({
  expanded: props.expanded,
  activeTabKey: props.activeTabKey || props.defaultActiveTabKey || props.tabList?.[0]?.key,
  loading: props.lazy,
  headerComponents: [],
  cardHeight: '',
  currentTabList: []
})
let extra = ref(null)
let tabBarExtraContent = ref(null)
onMounted(()=>{
  const collapseCardBodyDom = cardRef.value.querySelector('.ant-card-body')
  if(collapseCardBodyDom){
    if (state.expanded) {
    collapseCardBodyDom.style.display = 'block';
  } else {
    collapseCardBodyDom.style.display = 'none';
  }
  }
  if (props.cardHeightScreen) {
    cardHeightChange()
    window.addEventListener('resize', debounce(cardHeightChange, 150))
  }
  if(props.lazy&&cardRef.value){
    createObserver()
    insThis.observer.observe(cardRef.value)
  }
})
watch(()=>props.expanded,(newExpanded,oldExpanded)=>{
  state.expanded = newExpanded
},{immediate:true})
const createObserver = () =>{
insThis.observer = new IntersectionObserver((entries,observer)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      state.loading = false
    }
  })
},{
  root:null,
  rootMargin:'0px'
})
}
const _iconClick = (e) => {
  state.expanded = !state.expanded
  const collapseCardBodyDom = cardRef.value.querySelector('.ant-card-body')
  if(collapseCardBodyDom){
    if (state.expanded) {
    collapseCardBodyDom.style.display = 'block';
  } else {
    collapseCardBodyDom.style.display = 'none';
  }
  }

  // extra只初始化渲染，state.expanded 更改不会引起图标变化， 因此替换dom结构
  e.currentTarget.children[0].innerHTML = `<use xlink:href=\"#${state.expanded ? 'gy-fold' : 'gy-fold-away'}\"></use>`
}
if (props.legend) {
  extra.value = <div>
    {/* <div class={`${_prefix}-card-container-legend-line`}></div> */}
    <div >
    <Icon type={state.expanded ? 'gy-fold' : 'gy-fold-away'} class={`${_prefix}-card-container-legend-icon`} onClick={_iconClick}/>
  </div>
  </div>
} else if (props.tabList) {
  tabBarExtraContent.value = {
    right: <div class={`${_prefix}-card-container-legend-tips`}>{ }</div>
  }
}

const _this = getCurrentInstance().proxy

let cardRef = ref(null)


onUnmounted(() => {
  if(props.lazy){
    insThis.observer&&insThis.observer.disconnect()
  }
  props.cardHeightScreen && window.removeEventListener('resize', cardHeightChange)
  cardRef.value=null;
  extra.value=null;
  tabBarExtraContent.value=null
})

const cardHeightChange = () => {
  const containerHeight = props.legend ? document.body.clientHeight - 109 - 54 : document.body.clientHeight - 109
  const cardChildrenHeight = cardRef.value?.querySelector('.ant-card-body')?.children[0].clientHeight
  if (containerHeight !== state.cardHeight) {
    state.cardHeight = containerHeight < cardChildrenHeight ? cardChildrenHeight : containerHeight + 'px'
  }
}

const debounce = (fn, delay) => {
  let timer = null
  return function () {
    const context = this; const args = arguments
    timer && clearTimeout(timer)
    timer = setTimeout(() => {
      fn.apply(context, args)
    }, delay)
  }
}

const _initTabList = () => {
  if (props.tabList) {
    state.currentTabList = props.tabList.map(tab => {
      return {
        ...tab,
        tab: <div class={tab.require ? `${_prefix}-collapsecard-container-title-require` : ''}>{tab.tab}</div>
      }
    })
  }
}

_initTabList()

const onTabChange = (key) => {
  state.activeTabKey = key
}

const _renderBtnContainer = () => {
  if (!props.enableButtonBar) return null
  return state.headerComponents
}

const _refresh = () => {
  state.loading = true
  setTimeout(() => {
    state.loading = false
  }, 500)
}

const renderBody = (tabList, children) => {
  if (tabList.length) {
    return tabList.map(tab => h('div', { key: tab.key, style: { display: tab.key === state.activeTabKey ? '' : 'none' } }, tab.content));
  } else {
    return children
  }
}

const render = () => {
  const children = _this.$slots.default ? _this.$slots.default() : null
  const reg = /[^:]*:([^:]*)/
  if (props.noCard) {
    return <div>{children}</div>
  }
  const currentTitle = props.legend && (
    <div class={props.titleRequire ? `${_prefix}-card-container-title-require ${_prefix}-card-container-title` : `${_prefix}-card-container-title`}>
       <span class={`${_prefix}-card-container-title-legend`}>{Object.prototype.toString.call(props.legend) === '[object Object]' ? props.legend : props.legend?.replace && props.legend.replace(reg, '$1')}</span>
       {props.tips&&<span class={`${_prefix}-card-container-title-tips`}>{<Tooltip title={props.tips} color={'#1D2129'} placement={'right'}> <Icon type='Icon-Table-Info-Nomal'></Icon></Tooltip>}</span>}
    </div>
  )

  return (
    <div class={`${_prefix}-fieldset`}data-key={Math.uuid()} data-fieldset-title={Object.prototype.toString.call(props.legend) === '[object Object]' ? props.legend : props.legend?.replace && props.legend.replace(reg, '$1')}>
    <div class={`${_prefix}-card-container`} ref={cardRef} style={{ ...props.style }}>
      <Card
        title={props.legend && currentTitle}
        tabList={props.tabList && state.currentTabList}
        activeTabKey={state.activeTabKey}
        extra={extra.value}
        bordered={false}
        tabBarExtraContent={tabBarExtraContent.value}
        onTabChange={onTabChange}
        loading={state.loading}
      >
          {renderBody( props.tabList, children)}
      </Card>
    </div>
  </div>
  )
}
</script>

<style lang="less">
@import url("./style/index.less");
</style>
