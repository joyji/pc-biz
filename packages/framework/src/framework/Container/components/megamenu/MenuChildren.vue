<template>
  <component :is='renderSecondChildrenMenu' ref='menuchildrenRef'/>
</template>
<script lang='jsx' setup>
import {useAppStore} from '@/stores/app'
import { Icon } from '@amix/components';
import {listener} from "@amix/tools"
import {onUnmounted } from 'vue';

const {addOnResize} = listener
const store = useAppStore()
const {_prefix} = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  menuClick: Function,
  menu: Object,
  selectedKeys: Array
})
const state = reactive({
  flag: true,
  dom: null
})
const menuchildrenRef = ref(null)
let removeOnResize
onMounted(() => {
  /* eslint-disable */
  state.dom = menuchildrenRef.value
  _setComHeight()
  removeOnResize = addOnResize(() => {
    if (state.flag) {
      state.flag = false
      const timeout = setTimeout(() => {
        _setComHeight()
        state.flag = true
      }, 100)
      clearTimeout(timeout)
    }
  })
})

onUnmounted(() => {
  removeOnResize()
})
const _setComHeight = () => {
  state.dom.style.maxHeight = (document.documentElement.clientHeight * 4 / 5) + 'px'
}
const handleMouseE = (e) => {
  e.target.style.opacity = '0.65'
  e.target.style.color = store.themeColor
}
const handleMouseL = (e) => {
  e.target.style.opacity = '1'
  e.target.style.color = '#555'
}
const renderFifthChildrenMenu = (children = [], prefix) => {
  const ret = children.map(item => {
        return (
            <li key={item.id} onClick={e => props.menuClick(e, item)}>
              {
                item.url ? (
                    <span onMouseenter={handleMouseE} onMouseleave={handleMouseL}
                          class={`${prefix}-item-megamenuFourth${item.id === store.activeTabId}`}><div class="solid-circle"></div>{item.name}</span>
                ) : (
                    <span style={{cursor:'default'}}><div class="solid-circle"></div>{item.name}</span>
                )
              }
            </li>
        )
      }
  )
  return ret
}
const renderForthChildrenMenu = (children = [], prefix) => {
  console.log(store.activeTabId);
  const ret = children.map(item => {
    if(item.children){
      return (<div>
            <li key={item.id} onClick={e => props.menuClick(e, item)}>
              {
                item.url ? (
                    <span onMouseenter={handleMouseE} onMouseleave={handleMouseL}
                          class={`${prefix}-item-megamenuFourth${item.id === store.activeTabId}`}>{item.name}</span>
                ) : (
                    <span style={{cursor:'default'}} class={`${prefix}-item-megamenuFourth${store.activeTabId.startsWith(item.id)}`}>{item.name}</span>
                )
              }
            </li>
             <ul class={`${prefix}`} >
                    {renderFifthChildrenMenu(item.children, `${prefix}`)}
                  </ul>
                </div>
        )
    }
        return (
            <li key={item.id} onClick={e => props.menuClick(e, item)}>
              {
                item.url ? (
                    <span onMouseenter={handleMouseE} onMouseleave={handleMouseL}
                          class={`${prefix}-item-megamenuFourth${item.id === store.activeTabId}`}><div class="solid-circle"></div>{item.name}</span>
                ) : (
                    <span style={{cursor:'default'}}><div class="solid-circle"></div>{item.name}</span>
                )
              }
            </li>
        )
      }
  )
  return ret
}
const renderThirdChildrenMenu = (children = [], prefix) => {
  return (
      <ul class={`${prefix}-child`}>
        {
          children.map((item) => {
            if (item.children) {
              return (
                <div>
                  <li
                    key={item.id}
                    onClick={e => props.menuClick(e, item)}
                  >
                  <span 
                        style={{color: props.selectedKeys.includes(item.id) ? store.themeColor : 'rgba(0,0,0,0.90)',cursor:item.url?'pointer':'default'}}
                        class={`${prefix}-child-item-megamenu ${prefix}-child-item-megamenu${item.id === store.activeTabId}`}>{item.name}</span>
                  </li>
                  <ul class={`${prefix}-childFourth`}>
                    {renderForthChildrenMenu(item.children, `${prefix}-childFourth`)}
                  </ul>
                </div>
              )
            }
            return (
                <li
                    key={item.id}
                    onClick={e => props.menuClick(e, item)}
                >
                  {
                    item.url ? (
                      <span onMouseenter={handleMouseE} onMouseleave={handleMouseL}
                        style={{color: props.selectedKeys.includes(item.id) ? store.themeColor : 'rgba(0,0,0,0.90)',cursor:item.url?'pointer':'default'}}
                        class={`${prefix}-child-item-megamenu ${prefix}-child-item-megamenu${item.id === store.activeTabId}`}>{item.name}</span>
                    ) : (
                        <span style={{cursor:'default'}} class='nav-item-disabled'>{item.name}</span>
                    )
                  }
                </li>)
          })
        }
      </ul>
  )
}
const renderSecondChildrenMenu = () => {
  const children = props.menu.children
  const prefix = `${_prefix}-menu-children`
  return (
      <div class={`${prefix}-container`}>
        <div class={`${prefix}-container-wrapper`}>
          {
            children && children.map((child,index) => {
              return (
                  <div key={child.id} style={{background:index%2===1?'#F8FAFF':'#FFFFFF'}}>
                    <div class={`${prefix}-container-wrapper-item`}>
                      <div class={`${prefix}-container-wrapper-item-menu`} onClick={e => props.menuClick(e, child)}>
                          <div class={`${prefix}-container-wrapper-item-menu-bottom`}>
                            <span
                            style={{color: props.selectedKeys.includes(child.id) ? store.themeColor : '#1b1e23',cursor:child.url?'pointer':'default'}}
                            class={`${prefix}-container-wrapper-item-menu-name`}>
                          {child.name}
                          <Icon type='gy-enter' style={{fontSize:'14px',marginTop:'2px',marginLeft:'3px'}}/>
                        </span>
                          </div>
                      </div>
                    </div>
                    <div>
                      {renderThirdChildrenMenu(child.children, `${prefix}-container-wrapper-item`)}
                    </div>
                  </div>)
            })
          }
        </div>
      </div>
  )
}
</script>
<style lang='less'>
@import "../../../../style/index.less";

.@{prefix}-menu-children-container {
  .@{prefix}-menu-children-container-wrapper-item-menu-name {
    color: #1b1e23;
  }
  .@{prefix}-menu-children-container-wrapper-item-menu-name.active {
    color: #1b1e23;
  }
}
</style>
