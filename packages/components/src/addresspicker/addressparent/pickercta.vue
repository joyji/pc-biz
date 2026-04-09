<template>
  <component :is="_renderPickercta" />
</template>
<script setup lang="jsx">
import { Icon } from '../../index'
import { getDictTree } from '../../../utils/base'
import { getComponentLangData } from '../../../utils/lang';
import TabPanes from '../tabpanes'
import { flatData, fuzzySearch, getAddressName, getPreTabKey, resetTabPanes, restructureData, getDetailAddressKey } from '../tool'
import { listener } from "@amix/tools"
import { nextTick } from 'vue';

const { addBodyEventListener, removeBodyEventListener } = listener

const props = defineProps({
  disableSearch: {
    type: Boolean,
    default: false
  },
  id: String,
  item: Object,
  dictCode: String,
  value: String,
  joint: Boolean,
  dropDown: String,
  resetDropDown: Function,
  resetValue: Function,
  onChange: Function,
  dictItem: {
    type: String,
    default: '/dict/getDictTree'
  },
  showTop: Boolean,
  setFormState: Function,
  initValue: String
})
const state = reactive({
  panes: [],
  activeKey: 'null',
  selectedItems: [],
  tempValue: '',
  flatData: [],
  detailAddress:''
})

const { proxy } = getCurrentInstance()
const _this = proxy
const roId = Math.uuid()
const areaRef = ref(null)
const inputRef = ref(null)
const activeArea = ref(false)

onMounted(
  () => {
    getDictTree(props.dictCode || 'District', props.dictItem).then((data) => {
      let res = []
      if(data.code==='00000000'){
        res = data.data
      }
      _this.dataSource = restructureData(res)
      state.flatData = flatData(_this.dataSource)
      let panes;
      let activeKey;
      if (props.initValue) {
        let temp = JSON.parse(props.initValue);
        let nameArr = [...temp.name];
        panes = getInitPanes(temp.code, _this.dataSource.children, {
          panes: setPaneData(_this.dataSource, nameArr.shift()),
          nameArr,
        })
        if (temp.hasOwnProperty('detailAddress')) {
          activeKey = getDetailAddressKey(temp.code.length)
        } else if (temp.code.length === 2) {
          activeKey = 'tab88'
        } else if (temp.code.length === 1) {
          activeKey = 'tab8'
        }
        state.detailAddress = temp.detailAddress;
        !temp.detailAddress && (activeArea.value = true);
        props.onChange?.(props.initValue)
      } else {
        panes = setPaneData(_this.dataSource);
        activeKey = _this.dataSource ? 'tab8' : 'null';
      }
      state.panes = panes;
      state.activeKey = activeKey;
    })
    addBodyEventListener(`pickercta-id-${props.id}`, handleExecute, 'click')
  }
)

watch(
  () => props.value,
  (newValue, oldValue) => {
    if (!newValue && newValue !== oldValue) {
      state.panes = setPaneData(_this.dataSource)
      state.activeKey = 'tab8'
    }
    // let addressV = JSON.stringify({ code: state.selectedItems.map(item => item.code), address: newValue })
    // props.onChange && props.onChange(addressV)
    // props.setFormState && props.setFormState(props.item.code, addressV)
  }
)

watch(
  () => props.initValue,
  (newInitValue, oldInitValue) => {
    let activeKey;
      let panes;
    if (newInitValue && newInitValue !== oldInitValue) {
     
      let temp = JSON.parse(newInitValue);
        let nameArr = [...temp.name];
        state.detailAddress = temp.detailAddress;
        panes = getInitPanes(temp.code, _this.dataSource.children, {
          panes: setPaneData(_this.dataSource, nameArr.shift()),
          nameArr,
        })
        if (temp.hasOwnProperty('detailAddress')) {
          activeKey = getDetailAddressKey(temp.code.length)
        } else if (temp.code.length === 3) {
          activeKey = 'tab888'
        } else if (temp.code.length === 2) {
          activeKey = 'tab88'
        } else if (temp.code.length === 1) {
          activeKey = 'tab8'
        }
        state.panes = panes;
    state.activeKey = activeKey;
          !temp.detailAddress && (activeArea.value = true);
          props.onChange?.(newInitValue)
       
    }else if(!newInitValue){
      panes = setPaneData(_this.dataSource);
        activeKey = _this.dataSource ? 'tab8' : 'null';
        state.panes = panes;
    state.activeKey = activeKey;
    }
    
    // let addressV = JSON.stringify({ code: state.selectedItems.map(item => item.code), address: newValue })
    // props.onChange && props.onChange(addressV)
    // props.setFormState && props.setFormState(props.item.code, addressV)
  }
)


watch(() => state.activeKey, () => {
  if (activeArea.value) {
  }
})

onBeforeUnmount(
  () => {
    removeBodyEventListener(`pickercta-id-${props.id}`)
  }
)

const getInitPanes = (target, data, { panes, nameArr }) => {
  return target.reduce((prev, cur) => {
    let panel = data.find(item => item.code === cur);
    if (panel && panel.children) {
      data = panel.children;
    }
    return prev.concat(setPaneData(panel, nameArr.shift()))
  }, panes)
}

const handleExecute = (e) => {
  const ret = getCtaNode()?.compareDocumentPosition(e.target)
  if (ret !== 20 && props.dropDown !== 'down') {
    props.resetDropDown && props.resetDropDown(e.target)
  }
}

const setPaneData = (value, customName) => {
  if (!value) return [{ title: 'null', content: getComponentLangData().dataIsEmpty, key: 'null', closable: false }]
  if (value && !value.children) {
    return [{
      title: getComponentLangData().detailedAddress,
      content: <textarea
        ref={areaRef}
        value={state.detailAddress}
        onChange={addDetailMes}
        onBlur={triggerAddressValue}
        placeholder={getComponentLangData().pleaseProvideDetailAddressInformation}
        class='custom-select-box-dropdown-detail-area' />,
      key: value.tabKey
    }]
  }
  return [].concat({
    title: customName || getComponentLangData().pleaseSelect,
    content: <div class='custom-select-box-dropdown-detail-ul'>{value.children.map((item) => {
      return (<span
        key={item.sortCode}
        class='custom-select-box-dropdown-detail-ul-li'
        onClick={() => handleLiClick(item)}
      >
        {item.name}
      </span>)
    })}</div>,
    key: value.tabKey,
    closable: value.tabKey === 'tab' ? value.tabKey !== 'tab' : value.tabKey !== 'tab8'
  })
}

const handleLiClick = (item) => {
  const result = resetPanesArray(state.panes, item)
  state.panes = result.panes
  state.activeKey = item.tabKey
  state.selectedItems = state.selectedItems.filter((fit) => fit.tabKey.length < item.tabKey.length).concat([item])
  if (!item.children) {
    state.tempValue = result.value
    props.resetValue && props.resetValue(result.value)
  }
}

const resetPanesArray = (originPanes, replacePane) => {
  const panesArray = originPanes.filter((fit) => fit.key.length < replacePane.tabKey.length)
    .map((item) => {
      if (item.key === getPreTabKey(replacePane.tabKey) || item.key === 'tab') {
        return { ...item, title: replacePane.name }
      }
      return item
    }).concat(setPaneData(replacePane))
  activeArea.value = !Array.isArray(replacePane.children);
  return replacePane.children
    ? { panes: panesArray }
    : { panes: panesArray, value: props.joint ? getAddressName(_this.dataSource, replacePane).join(' ') : replacePane.name }
}

const triggerAddressValue = () => {
  const [nameAddress, ...rest] = props.value?.split('，');
  if (nameAddress) {
    const nameArr = nameAddress.split(' ');
    const code = []
    while (nameArr.length) {
      const targetName = nameArr.shift()
      const target = state.flatData.find(item => item.name === targetName);
      target && code.push(target.code)
    }
    props.onChange && props.onChange(props.value && JSON.stringify({ code: code, name: nameAddress.split(' '), nameAddress, detailAddress: rest.join('') }))
  }
}

const addDetailMes = (e) => {
  const spvalue = props.value.split('，')
  if (spvalue[1] && spvalue[1] !== e.target.value) {
    props.resetValue && props.resetValue(e.target.value !== '' ? spvalue[0] + '，' + e.target.value : spvalue[0])
  }
  if (spvalue.length < 2) {
    props.resetValue && props.resetValue(props.value + '，' + e.target.value)
  }
}

const getSearchValue = () => {
  return inputRef.value.value
}

const _searchClick = (e) => {
  if (e.charCode === 13 || e === '13') {
    let params;
    let activeKey;
    const searchRet = fuzzySearch(state.flatData, getSearchValue())
    const type = Object.prototype.toString.call(searchRet).slice(8, -1)
    if (type === 'String') {
      params = _this.dataSource
      activeKey = 'tab8'
    } else if (type === 'Array' && searchRet.length > 0) {
      params = { children: searchRet, tabKey: 'tab' }
      activeKey = 'tab'
    } else {
      params = null
      activeKey = 'null'
    }
    state.panes = setPaneData(params)
    state.activeKey = activeKey
  }
}

const getCtaNode = () => {
  return document.getElementById(`pickercta-id-${props.id}`)
}

const _removeTab = (targetKey) => {
  const result = resetTabPanes(state.panes, targetKey)
  state.panes = result.panes
  state.activeKey = result.activeKey
}

const setActiveKey = (activeKey) => {
  state.activeKey = activeKey
}

const _renderPickercta = () => {
  const pickerStyle = props.showTop ? { bottom: '0px' } : { top: '33px' }
  return (
    <div
      style={pickerStyle} id={`pickercta-id-${props.id}`}
      class={`custom-select-box${props.id} custom-select-box custom-select-${props.dropDown}`}
    >
      <div class='custom-select-box-dropdown'>
      
        <div class='custom-select-box-dropdown-detail'>
          <TabPanes
            activeKey={state.activeKey}
            panes={state.panes}
            removeOnTab={_removeTab}
            setActiveKey={setActiveKey}
          />
        </div>
      </div>
    </div>
  )
}
</script>
<style lang="less"></style>
