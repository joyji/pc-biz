<!--
 * @Author: rhuang
 * @Date: 2022-02-11 10:28:42
 * @LastEditTime: 2023-12-07 14:59:48
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: megamenu
-->
<template>
  <component :is='_navBarStyle' />
</template>
<script setup lang='jsx'>
import { Icon } from "@amix/components"
import MenuChildren from './MenuChildren'
import MenuSearch from './MenuSearch'
import config from '@/lib/config'
import { removeLevelMore, flatToTree, reCoverSurround } from '@/lib/menutransform'
import Logo from './style/logo.svg'
import { useAppStore } from '@/stores/app'
import {listener} from "@amix/tools";
import {MenuFoldOutlined, MenuUnfoldOutlined} from '@ant-design/icons-vue';

const { _prefix, surface } = inject('GLOBAL_CONFIG', {})
defineOptions({
  name: 'MegaMenu'
})

const { addOnResize } = listener
const _this = getCurrentInstance().proxy
let megaMenuThis = {}
megaMenuThis.offsetWidth = 0
megaMenuThis.moveWidth = 210
megaMenuThis.flag = true
const pageStyle = config.surface.defaultOptions.pageStyle
const props = defineProps({
  NavRight: Object
})
const wrapper = ref(null);
const containerRef = ref(null);
const right = ref(null);
const left = ref(null);
const menuWrapper = ref(null);

const store = useAppStore()
const state = reactive({
  menuData: [],
  currentMenu: '00',
  menu:{},
  selectedKeys: []
})

const configMenuWidth = parseInt(surface.defaultOptions.menuWidth) + 15

const _getTreeArr = (key) => {
  let treeArray = []
  if (key && key.length < 30) {
    key.split('-').forEach((item, index, array) => {
      treeArray.push(array.slice(0, index + 1).join('-'))
    })
    _this.$cache.setItem('menuId', treeArray)
  } else {
    treeArray = JSON.parse(_this.$cache.getItem('menuId'))
  }
  return treeArray
}

watch(() => store.activeTabId, (newTabId, oldTabId) => {
  if (newTabId && newTabId !== oldTabId) {
    state.selectedKeys = _getTreeArr(newTabId)
  }
})

onMounted(() => {
  if (store.menuType && !store.menuType.includes('navTree')) {
    megaMenuThis.offsetWidth = wrapper.value.offsetWidth
    addOnResize(checkWidth, true)
    if (store.menuList) {
      const dataSource = removeLevelMore(flatToTree(reCoverSurround(store.menuList)).data)
      store.menuMount(dataSource)
      if (megaMenuThis.flag) {
        state.menuData = dataSource
        nextTick(() => {
          checkWidth()
        })
      }
    }
  }
})
watch(() => store.menuList, (newMenu, oldMenu) => {
  if (newMenu && newMenu !== oldMenu) {
    const res = reCoverSurround(newMenu)
    const dataSource = removeLevelMore(flatToTree(res).data)
    store.menuMount(dataSource)
    if (megaMenuThis.flag) {
      state.flatMenuData = res
      state.menuData = dataSource
    }
  }
})
onBeforeUnmount(() => {
  megaMenuThis.flag = false
})
//记录菜单点击量
const saveMenuClick = (menuId) => {
  _this.$rest.post(`/navigation/saveClickMenu/${menuId}`, {},null,'config')
        .then(res => {
          if (res) {
               
          } else {
              _this.$Message.error(langData.base.appframe.common.saveFailed)
          }
        })
        .catch(error => {
            // 处理异常
        })
}

const _menuClick = (e, item, menuType) => {
  state.currentMenu = item.sortCode;

  e.stopPropagation()
  if (menuType !== 'megaTree') {
    if (!item.children || item.children.length === 0) {
      const prefix = _prefix
      const { name, url, param, id } = item
      if (item.container && item.container === 'iframe') {
        _this.$flexTabs.createIframeTab({ ...item })
      } else {
        // megaMenuThis.flexTabsInstance.createTab({...item});
        saveMenuClick(item.id);//记录菜单点击量
        _this.$flexTabs.createTab(name, url, param, id)
      }
      // changeSecondChildrenMenu(e, `${prefix}-menu-children`, 'none')
      const childrenMenu = document.getElementsByClassName(`${prefix}-menu-children`)
      Array.from(childrenMenu).forEach(menu => {
        if (menu.style.display !== 'none') {
          menu.style.display = 'none'
        }
      })
    }
  } else {
    const childData = removeLevelMore(flatToTree(store.menuList).data).filter(dataItem => dataItem.id === item.id)
    const childArray = childData[0].children
    store.treeData = childArray || []
    store.treeState = childArray ? '' : 'none'
    store.menuWidth = childArray ? configMenuWidth || 265 : 15
    // 如果是没有子菜单的菜单，并且该菜单有URL
    if ((!childArray || childArray.length === 0) && childData[0] && childData[0].url) {
      saveMenuClick(item.id);//记录菜单点击量
      const { name, url, param, id } = childData[0]
      if (childData[0].container && childData[0].container === 'iframe') {
        _this.$flexTabs.createIframeTab({ ...childData[0] })
      } else {
        // megaMenuThis.flexTabsInstance.createTab({...item});
        _this.$flexTabs.createTab(name, url, param, id)
      }
    }
  }
}
const checkWidth = () => {
  if (wrapper.value) {
    const menuNumber = containerRef.value.offsetWidth;
    if (wrapper.value.offsetWidth < menuNumber) {
      right.value.style.display = 'inline-block';
      left.value.style.display = left.value.style.display === 'inline-block' ? 'inline-block' : 'none';
    } else {
      right.value.style.display = 'none';
      const marginLeft = _getValue(menuWrapper.value.style.marginLeft)
      if (marginLeft >= 0) {
        left.value.style.display = 'none'
      }
      if (left.value.style.display !== 'none' && megaMenuThis.offsetWidth < wrapper.value.offsetWidth) {
        const dValue = (marginLeft + (wrapper.value.offsetWidth - megaMenuThis.offsetWidth))
        if (dValue >= 0) {
          left.value.style.display = 'none'
        }
        menuWrapper.value.style.marginLeft = (dValue >= 0 ? 0 : dValue) + 'px'
      }
    }
    megaMenuThis.offsetWidth = wrapper.value.offsetWidth
  }
}
const thirdChildrenMenuShow = (e, prefix) => {
  const dom = e.currentTarget.parentNode
  const ul = Array.from(dom.children).filter(item => item.className === prefix)[0]
  const icon = Array.from(dom.children).filter(item => item.className === prefix + '-icon')[0]
  if (ul) {
    const display = getComputedStyle(ul).display
    ul.style.display = display === 'none' ? 'block' : 'none'
    icon.style.transform = display === 'none' ? 'rotate(90deg)' : 'rotate(0deg)'
  }
}
const changeSecondChildrenMenu = (status, menu,e) => {
  $(".ro-menu").removeClass("tempActive");//先移除 临时的active 类样式[下面根据逻辑动态添加]

  if (menu) {
    state.menu = menu;
  }
  const dom = document.getElementsByClassName(`ro-menu-children`)[0]
  if (dom) {
    dom.style.display = status;
    if (menu && (!menu.children || menu.children && !menu.children.length)) {
       
      dom.style.display = 'none';

      if(status=='block'){//"首页" 菜单,没有子菜单,但是是选中状态,特殊增加tempActive
        if(e){
        if(e.currentTarget.parentElement.className.indexOf('tempActive')==-1){
          e.currentTarget.parentElement.className=e.currentTarget.parentElement.className+' tempActive'
        }
      }
      }
    }
    else{
      if(e){
        if(e.currentTarget.parentElement.className.indexOf('tempActive')==-1){
          e.currentTarget.parentElement.className=e.currentTarget.parentElement.className+' tempActive'
        }
      }
    }
  }
}
const renderMenu = (prefix, menuType) => {
  const menuItemLay = config.surface.defaultOptions.menuItemLayout
  if (menuType !== 'megaTree') {
    return (
      <div
        ref={containerRef}
        class={`${prefix}-menu-container`}
        onMouseleave={() => changeSecondChildrenMenu('none')}>
        {state.menuData.map((menu) => {
          return (
            <div
              onClick={(e) => _menuClick(e, menu,menuType)}
              class={`${prefix}-menu ${state.selectedKeys.includes(menu.id) ? 'active' : ''}`}
              key={menu.name}
            >
              <span class={`${prefix}-menu-${menuItemLay}`} onMouseover={(e) => changeSecondChildrenMenu('block', menu,e)}>
                <span class={`${prefix}-menu-${menuItemLay}-name`} >{menu.name}</span>
              </span>
            </div>
          );
        })}
        <div
          class={`${prefix}-menu-children`} style={{ top: menuItemLay === 'vertical' ? '50px' : '48px', maxWidth: '62vw'}}
          onMouseleave={() => changeSecondChildrenMenu('none')}
        >
          <MenuChildren menu={state.menu} menuClick={_menuClick} selectedKeys={state.selectedKeys}/>
        </div>
      </div>
    );
  }
  return (
    <div class={`${prefix}-menu-container`}>
      {state.menuData.map((menu) => {
        return (
          <div
            onClick={(e) => _menuClick(e, menu, menuType)}
            class={`${prefix}-menu ${state.selectedKeys.includes(menu.id) ? 'active' : ''}`}
            key={menu.name}
          >
            <span class={`${prefix}-menu-${menuItemLay}`}>
              <span class={`${prefix}-menu-${menuItemLay}-icon`}><Icon type={menu.icon} /></span>
              <span class={`${prefix}-menu-${menuItemLay}-name`}>{menu.name}</span>
            </span>
          </div>);
      })}
    </div>
  );
}
const _getValue = (data) => {
  return parseFloat(data.split('px')[0] || 0, 10)
}
const _moveRight = () => {
  megaMenuThis.rightWidth = wrapper.value.scrollWidth - wrapper.value.offsetWidth
  const marginLeft = _getValue(menuWrapper.value.style.marginLeft)
  const dValue = -megaMenuThis.rightWidth + megaMenuThis.moveWidth
  if (dValue < 0) {
    menuWrapper.value.style.marginLeft = marginLeft - megaMenuThis.moveWidth + 'px'
  } else {
    menuWrapper.value.style.marginLeft = -megaMenuThis.rightWidth + marginLeft + 'px'
    right.value.style.display = 'none'
  }
  left.value.style.display = 'inline-block'
}
const _moveLeft = () => {
  const marginLeft = _getValue(menuWrapper.value.style.marginLeft)
  megaMenuThis.rightWidth = wrapper.value.scrollWidth - wrapper.value.offsetWidth
  const dValue = megaMenuThis.moveWidth + marginLeft
  if (dValue < 0) {
    menuWrapper.value.style.marginLeft = (marginLeft + megaMenuThis.moveWidth) + 'px'
  } else {
    menuWrapper.value.style.marginLeft = '0px'
    left.value.style.display = 'none'
  }
  right.value.style.display = 'inline-block'
}
const _goBackHome = () => {
  _this.$flexTabs.goToTab && _this.$flexTabs.goToTab()
}
const _toggleCollapsed = () => {
  store.menuWidth = store.navTreeCollapse ? 61 : parseInt(config.surface.defaultOptions.menuWidth) + 12 || 195
  store.navTreeCollapse = !store.navTreeCollapse
}
const _treeNavBar = (prefix, NavRight, menuType) => {
  return (
    <div class={`${prefix}-navTree-container`}>
      <div class={`${prefix}-leftTree-container-logo`} style={{ background: '#fff', height: pageStyle ? '50px' : '48px' }}>
        {
          !store.navTreeCollapse ?
            <span
              onClick={_goBackHome}
              style={{ position: 'fixed', left: '40px', top: '8px', zIndex: '10', display: 'inline-block' }}
            >
              <Logo
                style={{color: store.themeColor}}
                menuType={menuType}
                collapse={!store.navTreeCollapse}
              />
            </span> :
            <span
              onClick={_goBackHome}
              style={{ display: !pageStyle && !store.navTreeCollapse ? 'none' : 'inline-block', margin: '8px 24px 8px 40px' }}
            >
              <Logo
                style={{color: store.themeColor}}
                menuType={menuType}
                collapse={!store.navTreeCollapse}
              />
            </span>
        }
        {
          !store.navTreeCollapse ?
              <MenuFoldOutlined
                  onClick={_toggleCollapsed}
                  class={`${prefix}-leftTree-container-logo-collapsed`}
                  style={{ display: pageStyle ? 'none' : 'inline-block', margin: !store.navTreeCollapse ? '15px 11px' : '18px 20px 10px 0', color: store.themeColor, zIndex: 10 }}
              /> :
              <MenuUnfoldOutlined
                  onClick={_toggleCollapsed}
                  class={`${prefix}-leftTree-container-logo-collapsed`}
                  style={{ display: pageStyle ? 'none' : 'inline-block', margin: !store.navTreeCollapse ? '15px 11px' : '18px 20px 10px 0', color: store.themeColor, zIndex: 10 }}
              />
        }
      </div>

      <div style={{ display: "flex", alignItems: "center" }}>
        <div class={`${prefix}-navTree-container-right`}>
          <NavRight />
        </div>
      </div>
    </div>
  );
}

const _navBarGroup = (prefix, NavRight, menuType) => (
  <div class={`${prefix}-nav-container`} style={{height: config.surface.defaultOptions.menuItemLayout === 'vertical' ? '50px' : '47px' }}>
    <div style={{ display: 'flex',position:'relative',alignItems: 'center',height: '100%',width:'360px',minWidth:'280px'}}>
      <div style={{ display: 'flex', alignItems: 'center',height: '100%' }}>
        <img src={Logo} style={{width:'250px'}}/>
      </div>
      <div class={`${prefix}-nav-arrow-left`} ref={left} style={{ width: '30px' }}>
        <Icon type={'gy-left-arrow'} onClick={_moveLeft} />
      </div>
    </div>

    <div class={`${prefix}-nav-wrapper`} ref={wrapper}>
      <div class={`${prefix}-nav-menu-wrapper`} ref={menuWrapper}>
        {renderMenu(prefix, menuType)}
      </div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center',width: '267px', minWidth: '267px', height: '100%' ,justifyContent:'end'}}>
      <div class={`${prefix}-nav-arrow-right`} ref={right} style={{ width: '30px' }}>
        <Icon type={'gy-right-arrow'} onClick={_moveRight} />
      </div>
        <MenuSearch {...props}/>
        <NavRight
          menuType={menuType}
          flexTabs={_this.$flexTabs}
        />
    </div>
  </div>
)

const _navBarItem = (prefix, NavRight, menuType) => (
  <div class={`${prefix}-nav-container`} style={{ boxShadow:"0 2px 4px -1px rgba(0,0,0,0.12)", height: config.surface.defaultOptions.menuItemLayout === 'vertical' ? '50px' : '47px' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '222px', height: '100%' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minWidth: '154px', height: '100%' }}>
        <Logo backHome={_goBackHome} />
      </div>
    </div>

    <div class={`${prefix}-nav-wrapper`} ref={wrapper}>
      <div class={`${prefix}-nav-menu-wrapper`} ref={menuWrapper}>
        <div class={`${prefix}-nav-arrow-left`} ref={left.value} style={{ width: '50px' }}>
          <Icon type={'Icon-Menu-Left2'} onClick={_moveLeft} />
        </div>
        {renderMenu(prefix, menuType)}
      </div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', minWidth: '267px', height: '100%' }}>
     
      <div style={{ display: "flex", alignItems: "center" }}>
        <NavRight />
      </div>
    </div>
  </div>
)
const _navBarStyle = () => {
  switch (store.menuType) {
    case 'megaMenu':
      return _navBarGroup(_prefix,  props.NavRight, store.menuType)
    case 'megaTree':
      return _navBarItem(_prefix, props.NavRight, store.menuType)
    case 'navTree':
      return _treeNavBar(_prefix, props.NavRight, store.menuType)
    default:
      return _treeNavBar(_prefix, props.NavRight, store.menuType)
  }
}
</script>
<style lang="less">
@import url('./style/index.less');

</style>
