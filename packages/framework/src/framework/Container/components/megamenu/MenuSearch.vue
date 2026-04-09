<template>
  <component :is="renderMenuSearch" />
</template>
<script setup lang='jsx'>
import { Input, Menu, Dropdown } from 'ant-design-vue'
import { ClockCircleOutlined } from '@ant-design/icons-vue'
import { cache } from '@amix/tools'
import { onBeforeUnmount, onMounted, reactive, toRefs, ref, watch, nextTick } from 'vue'
import { useAppStore } from '@/stores/app'

const { _prefix } = inject('GLOBAL_CONFIG', {})
const store = useAppStore()
defineOptions({
  name: 'MenuSearch'
})

const { getItem } = cache

const _this = getCurrentInstance().proxy
const ctaRef = ref(null)
const targetDom = ref(null)
const props = defineProps({
  navtree:Boolean,
  fold:{
    type:Boolean,
    default: false
  },
  foldFunc:Function,
  themeColor:String
})
const state = reactive({
  value: '',
  inputValue: '',
  visible: false,
  head: 999,
  menu: JSON.parse(getItem('menu')),
  searchList: JSON.parse(localStorage.getItem('AMIXSUGSTORED')),
  itemList: [],
  input: null,
  navtree:props.navtree,
  inputStyls:{
				width: '120px',
				background: '#FAFAFF',
			}
})
const start = ref(false)
onMounted(() => {
  state.input = document.getElementById(`${_prefix}-menu-search-dropdown-input`)
  // state.input.onkeydown = handleKeyDown
  targetDom.value = ctaRef.value.querySelector('input')
  targetDom.value && (targetDom.value.style.backgroundColor = 'transparent')
  store.activeSearch = activeSearch;
})
onBeforeUnmount(() => {
  state.input.onkeydown = null
})
const activeSearch = () => {
  state.visible = true
  state.inputValue = ''
  // 防止在input中添加上快捷键的值
  setTimeout(() => {
    state.input && state.input.focus()
  }, 0)
}

const compositionStart = () => {
  start.value = true
}
const compositionEnd = () => {
  start.value = false
}
const renderMenuSearch = () => {
  const inputStls = {
			height: '30px', paddingLeft: '12px',paddingRight:'8px', borderRadius:'15px', ...state.inputStyls, width:'120px',
		}
		return (
			<div
				class={`${_prefix}-menu-search-container`}
				ref={ctaRef}
			>
				<Dropdown
					overlay={renderMenu()}
					overlayClassName={`${_prefix}-menu-search-dropdown`}
					getPopupContainer={(node) => node.parentNode}
					trigger={['click']}
					onOpenChange={onVisibleChange}
					open={state.visible}
				>
					<Input
            id={`${_prefix}-menu-search-dropdown-input`}
						placeholder="搜索菜单"
						onChange={handleChange}
            onPressEnter={handleKeyDown}
            onCompositionstart={compositionStart}
            onCompositionend={compositionEnd}
            autoComplete={'off'}
						style={inputStls}
						value={state.inputValue}
						suffix={
							<div
								ref={_this.searchIcon}
								class={`${_prefix}-search-icon ${_prefix}-search-icon${props.fold}`}
								onClick={()=>{
									props.fold && props.foldFunc();
									// this.searchHandle(inputValue)
								}}
							>
								<Icon type="gy-search" style={{color:'rgba(0,0,0,0.26)'}}/>
							</div>
						}
					/>
				</Dropdown>
			</div>
		);
}
const handleKeyDown = (e) => {
  const keyCode = e.keyCode || e.which || e.charCode
  const { head, visible, value, inputValue } = toRefs(state)
  const listLength = (value.value === '') ? state.searchList.length : state.itemList.length
  const list = (value.value === '') ? state.searchList : getItemValueList()
  if (keyCode === 13 && visible.value) {
    searchHandle(inputValue.value)
  } else if (keyCode === 40 && visible.value) {
    let currentHead = head.value + 1;
    (head.value === 999) && (currentHead = 0)
    if (currentHead === listLength) {
      currentHead = 0
    }
    state.inputValue = list[currentHead]
    state.head = currentHead
  } else if (keyCode === 38 && visible.value) {
    e.preventDefault()
    let currentHead = head.value - 1;
    (head.value === 999) && (currentHead = listLength - 1)
    if (currentHead === -1) {
      currentHead = listLength - 1
    }
    state.inputValue = list[currentHead]
    state.head = currentHead
  }
}
const getItemValueList = () => {
  const list = []
  state.itemList.forEach((item) => {
    list.push(item.name)
  })
  return list
}
const getUrlByName = (list, name) => {
  list.forEach((item, index) => {
    if (item.name.includes(name) && item.url !== null) {
      state.itemList.push(item)
    } else {
      item.children && getUrlByName(item.children, name)
    }
  })
}
const addToMenuSearchList = (value) => {
  const index = state.searchList.indexOf(value)
  if (index === -1) {
    state.searchList.unshift(value)
    localStorage.setItem('AMIXSUGSTORED', JSON.stringify(state.searchList))
  } else {
    state.searchList.splice(index, 1)
    state.searchList.unshift(value)
  }
}
const searchHandle = (currentValue) => {
  const value = currentValue.trim()
  if (value !== '') {
    state.itemList = []
    getUrlByName(state.menu, value)
    for (let i = 0; i < state.itemList.length; i++) {
      if (state.itemList[i].name && state.itemList[i].name === value) {
        openFlexTabs(state.itemList[i].name, state.itemList[i].url)
        return
      }
    }
    if (state.itemList.length === 1) {
      openFlexTabs(state.itemList[0].name, state.itemList[0].url)
    } else {
      addToMenuSearchList(value)
      state.value = value
      state.inputValue = value
      state.head = 999
      state.itemList.length === 0 && _this.$Message.info('无结果')
    }
  } else {
    state.value = ''
    state.inputValue = ''
    state.head = 999
    state.input.focus()
  }
}
const openFlexTabs = (value, url) => {
  addToMenuSearchList(value)
  state.value = value
  state.inputValue = value
  state.visible = false
  _this.$flexTabs.open(value, url)
}
watch(() => state.value, (newModeler) => {
  if (newModeler !== '') {
    state.itemList = []
    nextTick(getUrlByName(state.menu, newModeler))
  }
})
const renderMenu = () => {
  if (!state.searchList) {
    state.searchList = []
  }
  if (state.value === '') {
    return <Menu>
      {state.searchList.map((item, index) => {
        return <Menu.Item key={index} onClick={() => searchHandle(item)}>
          <div class={`${_prefix}-menu-search-dropdown-item`}>
            <span class={`${_prefix}-menu-search-dropdown-item-text`}>{item}</span>
            <ClockCircleOutlined class={`${_prefix}-menu-search-dropdown-item-icon`} />
          </div>
        </Menu.Item>
      })}
    </Menu>
  } else {
    // state.itemList = []
    // getUrlByName(state.menu, state.value)
    return <Menu>
      {state.itemList.map((item, index) => {
        return <Menu.Item key={index} onClick={() => openFlexTabs(item.name, item.url)}>
          {item.name}
        </Menu.Item>
      })}
    </Menu>
  }
}
const handleChange = (e) => {
  state.value = e.target.value
  state.inputValue = e.target.value
  state.head = 999
  state.visible = true
}
const onVisibleChange = (visible) => {
  state.visible = visible
}
</script>
<style lang='less'>
@import url('./style/index.less');
</style>
