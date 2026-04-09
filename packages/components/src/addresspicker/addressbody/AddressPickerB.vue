<template>
  <component :is="_renderAddressPickerB" />
</template>
<script setup lang="jsx">
import { getDictTree } from '../../../utils/base'
import { getComponentLangData } from '../../../utils/lang';
import TabPanes from '../tabpanes'
import Icon from '../../icon'
import Text from '../../text'
import { listener,cache } from "@amix/tools"
import { flatData, fuzzySearch, restructureData, getPreTabKey, resetTabPanes, getAddressName, getValue, getDetailAddressKey } from '../tool'
import { onUnmounted } from 'vue';

const areaId = Math.uuid()
const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const { addBodyEventListener, removeBodyEventListener } = listener

const props = defineProps({
  id: {
    type: String
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //组件的数据模板
  item: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
  },
  //改变组件的值时触发事件
  onChange: {
    type: Function
  },
  joint: {
    type: Boolean,
    default: true
  },
  //是否可以搜索地址
  disableSearch: {
    type: Boolean,
    default: false
  },
  //使用字典项类型
  dictCode: {
    type: String,
    default: 'District'
  },
  //组件的值
  value: {
    type: [String, Object],
    default: ''
  },
  //字典项的请求
  dictItem: {
    type: String,
    default: '/dict/getDictTree'
  },
  //设置表单状态的函数（内部使用）
  setFormState: Function,
})

const tag = ref(null)
const addressCtaId = ref(null)
const dropBox = ref(null)
const selectedItems = ref([])
const id = Math.uuid()
const areaRef = ref(null)
const dataSource = ref([])
const flatDt = ref([])
const tempV = ref('')
const initTextAreaValue = ref('')
const activeArea = ref(false);
const state = reactive({
  icon: 'down',
  dropDown: 'down',
  panes: [],
  activeKey: 'null',
  value: getValue(props.value) || '',
  inputValue: ''
})

const getInitPanes = (target, data, { panes, nameArr }) => {
  return target.reduce((prev, cur) => {
    let panel = data.find(item => item.code === cur);
    if (panel && panel.children) {
      data = panel.children;
    }
    return prev.concat(setPaneData(panel, nameArr.shift()))
  }, panes)
}

const setPaneData = (value, customName) => {
  if (!value) return [{ title: 'null', content: getComponentLangData().dataIsEmpty, key: 'null', closable: false }]
  if (value && !value.children) {
    return [{
      title: getComponentLangData().detailedAddress,
      content: <textarea
        id={areaId}
        onBlur={addDetailMes}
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
        onClick={() => handleLiClick(item, value.tabKey)}
      >
        {item.name}
      </span>)
    })}</div>,
    key: value.tabKey,
    closable: value.tabKey === 'tab' ? value.tabKey !== 'tab' : value.tabKey !== 'tab8'
  })
}

const resetPanesArray = (originPanes, replacePane, key) => {
  if (key === 'tab') {
    originPanes.splice(1, originPanes.length - 1)
  }
  const panesArray = originPanes.filter((fit) => fit.key.length < replacePane.tabKey.length)
    .map((item) => {
      if (item.key === getPreTabKey(replacePane.tabKey) || (item.key === 'tab' && key === 'tab')) {
        return { ...item, title: replacePane.name }
      }
      return item
    }).concat(setPaneData(replacePane))
  activeArea.value = !Array.isArray(replacePane.children);
  return replacePane.children
    ? { panes: panesArray }
    : { panes: panesArray, value: props.joint ? getAddressName(dataSource.value, replacePane).join(' ') : replacePane.name }
}

const handleLiClick = (item, key) => {
  const result = resetPanesArray(state.panes, item, key)
  tempV.value = result.value
  selectedItems.value = selectedItems.value.filter((fit) => fit.tabKey.length < item.tabKey.length).concat([item])
  if (item.children) {
    state.panes = result.panes
    state.activeKey = item.tabKey
  } else {
    state.panes = result.panes
    state.activeKey = item.tabKey
  }
}

const addDetailMes = (e) => {
  const spvalue = tempV.value?.split('，')
  if (spvalue[1] && spvalue[1] !== e.target.value) {
    state.value = e.target.value ? spvalue[0] + '，' + e.target.value : spvalue[0]
  }
  if (spvalue.length < 2) {
    state.value = e.target.value ? tempV.value + '，' + e.target.value : tempV.value
  }
}

const handleRemoveTab = (targetKey) => {
  const result = resetTabPanes(state.panes, targetKey)
  state.panes = result.panes
  state.activeKey = result.activeKey
}

const handleClick = (e) => {
  e.stopPropagation()
  const position = addressCtaId.value.compareDocumentPosition(e.target)
  if (!props.readOnly && position === 20) {
    if (state.icon !== 'close-circle') {
      state.icon = state.icon === 'down' ? 'up' : 'down'
      state.dropDown = state.dropDown === 'down' ? 'up' : 'down'
      nextTick(() => {
        areaRef.value = document.getElementById(areaId)
        if (initTextAreaValue.value && areaRef.value) {
          areaRef.value.value = initTextAreaValue.value
          initTextAreaValue.value = ''
        } 
        areaRef.value && areaRef.value.focus()
      })
    } else {
      state.value = ''
      state.icon = state.dropDown
      state.panes = setPaneData(dataSource.value)
      state.activeKey = 'tab8'
      selectedItems.value = []
    }
  }
}

const handleSearchClick = (e) => {
  if (e.charCode === 13 || e === '13') {
    let params
    let activeKey
    const searchRet = fuzzySearch(flatDt.value, state.inputValue.value)
    const type = Object.prototype.toString.call(searchRet).slice(8, -1)
    if (type === 'String') {
      params = dataSource.value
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

const handleExecute = (e) => {
  if (state.dropDown !== 'down' && tag.value.compareDocumentPosition(e.target) !== 20 &&
    e.target.id !== `custom-select-input${props.id}` &&
    `custom-select-iconCta${props.id}` !== e.target.id) {
    state.dropDown = 'down'
    state.icon = 'down'
    handleChange(state.value)
  }
}

onMounted(async () => {
  if (!props.reading) {
    let res;
    if(!cache.getItem('District')||props.dictCode!=='District') {
      data = await getDictTree(props.dictCode || 'District', props.dictItem)
      if( data.code==='00000000'){
        res = data.data;
      }
    }else{
    res=JSON.parse(cache.getItem('District')) 
    }
      dataSource.value = restructureData(res)
      flatDt.value = flatData(dataSource.value)
      let panes;
      let activeKey;
      if (state.value) {
          let temp = JSON.parse(props.value);
          let nameArr = [...temp.name];
          panes = getInitPanes(temp.code, dataSource.value.children, {
              panes: setPaneData(dataSource.value, nameArr.shift()), 
              nameArr,
          })
          if (temp.detailAddress.length) {
              activeKey = getDetailAddressKey(temp.code.length)
          } else if (temp.code.length === 2) {
              activeKey = 'tab88'
          } else if (temp.code.length === 1) {
              activeKey = 'tab8'
          }
          initTextAreaValue.value = temp.detailAddress;
          tempV.value = state.value;
      } else {
          panes = setPaneData(dataSource.value);
          activeKey = dataSource.value ? 'tab8' : 'null';
      }
      state.panes = panes;
      state.activeKey = activeKey;
    
    dropBox.value = document.querySelectorAll(`.custom-select-box${props.id}`)
    addressCtaId.value = document.getElementById(`address-com-${props.id}-${id}`)
    if (dropBox.value.length > 0) {
      tag.value = dropBox.value[dropBox.value.length - 1]
      addBodyEventListener(id, handleExecute, 'click')
    }
  }
})

onUnmounted(() => {
  !props.reading && removeBodyEventListener(id)
})

watch(() => props.value, (value, oldValue) => {
  let nextValue = getValue(value)
  if (nextValue !== state.value) {
    let code;
    if (nextValue?.code && Array.isArray(nextValue.code)) {
      code = value.code
    }
    state.value = nextValue
    // handleChange(nextValue, code);
    let activeKey;
      let panes;
    if (value && value !== oldValue) {
     
      let temp = JSON.parse(value);
        let nameArr = [...temp.name];
        panes = getInitPanes(temp.code, dataSource.value.children, {
          panes: setPaneData(dataSource.value, nameArr.shift()),
          nameArr,
        })
        if (temp.detailAddress.length) {
          activeKey = getDetailAddressKey(temp.code.length)
        } else if (temp.code.length === 3) {
          activeKey = 'tab888'
        } else if (temp.code.length === 2) {
          activeKey = 'tab88'
        } else if (temp.code.length === 1) {
          activeKey = 'tab8'
        }
        initTextAreaValue.value = temp.detailAddress;
        !temp.detailAddress && (activeArea.value = true);
        props.onChange && props.onChange(value);
    }else if(!value){
      panes = setPaneData(_this.dataSource);
        activeKey = _this.dataSource ? 'tab8' : 'null';
    }
    state.panes = panes;
    state.activeKey = activeKey;
  }
})

watch(() => state.activeKey, () => {
  if (activeArea.value) {
    nextTick(() => {
      areaRef.value = document.getElementById(areaId)
      areaRef.value && areaRef.value.focus()
    })
  }
})

const _serializeParam = (params = {}, field) => {
  let str = ''
  if (typeof params === 'string') {
    str = params
  } else {
    if (Array.isArray(params) && field) {
      params.forEach((p) => {
        if (typeof p === 'string' || typeof p === 'number') {
          str = `${str};${field}=${p}`
        }
      })
    } else {
      Object.keys(params).forEach(p => {
        if (Array.isArray(params[p])) {
          str = `${str};${_serializeParam(params[p], p)}`
        } else {
          str = `${str};${p}=${params[p]}`
        }
      })
    }
  }
  return encodeURIComponent(str.replace(/^;/g, ''))
}
const handleMouseOver = () => {
  state.value && (state.icon = 'close-circle')
};
const handleMouseOut = () => {
  state.value && (state.icon = 'down')
};
const handleChange = (value, codeArr = []) => {
  debugger
  if (value) {
    let code = selectedItems.value.length ? selectedItems.value.map(item => item.code) : codeArr;
    let [name, ...rest] = value.split('，');
    name = name.split(' ');
    props.onChange && props.onChange(value && JSON.stringify({code, name,nameAddress: name.join(' '), detailAddress: rest.join('')}));
    // props.setFormState && props.setFormState(props.item.code, addressV);
  }
}

const setActiveKey = (activeKey) => {
  state.activeKey = activeKey
}

const _renderAddressPickerB = () => {
  const valueHolder = props.valuenullholder || valueNullHolder
  const styleObj =
    props.item && props.item.elementUIHint.htmlStyle && { ...JSON.parse(props.item.elementUIHint.htmlStyle) }
  const textValue =
    props.item?.limitedLength && state.value.length > props.item.limitedLength ? state.value.slice(0, props.item.limitedLength) : state.value.replace(/[\r\n]/g, '')
  if (props.reading) {
    return !props.isTable && !state.value
      ? (
        <div
          class={`${_prefix}-under-line-${readingInfoUnderLine}`}
          style={{ ...props.style, color: 'rgba(150,150,150,0.25)' }}
        >
          {valueHolder}
        </div >
      )
      : (
        <div class={`${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`} style={{ ...props.style }}>
          {state.value}
        </div >
      )
  }
  return (
    <div
      id={`address-com-${props.id}-${id}`}
      class="custom-select"
      style={{ ...styleObj, ...props.style }}
    >
      <Text
        id={`custom-select-input${props.id}`}
        class={"custom-select-input addressPickP-custom-select-input"}
        disableColor={!props.readOnly}
        onClick={handleClick}
        readOnly={props.readOnly}
        value={textValue}
      />
      <span class={`custom-select-toggle${state.icon === 'down' || state.icon === 'up' ? '' : 'close'}`} style={{ display: props.readOnly ? 'none' : '' }}>
        <Icon onClick={handleClick}
          id={`custom-select-iconCta${props.id}`}
          type={state.icon === 'down' ? 'Icon-Form-Direction-Small-Down': 'Icon-Form-Direction-Small-Up'} 
          onMouseout={handleMouseOut}
          onMouseover={handleMouseOver} />
      </span>
      <div style={{ top: '33px' }} class={`custom-select-box${props.id} custom-select-box custom-select-${state.dropDown}`}>
        <div class='custom-select-box-dropdown'>
          <div class={`custom-select-box-dropdown-search${props.disableSearch}`}>
            <input
              ref={instance => state.inputValue = instance?.value}
              class='custom-select-box-dropdown-searchfalse-input'
              onKeyPress={handleSearchClick}
              placeholder={getComponentLangData().searchBoxInter} />
            <span
              class='custom-select-box-dropdown-searchfalse-icon'>
              <Icon
                type='search1'
                onClick={() => handleSearchClick('13')}
              />
            </span>
          </div>
          <div class='custom-select-box-dropdown-detail'>
            <TabPanes
              activeKey={state.activeKey}
              panes={state.panes}
              removeOnTab={handleRemoveTab}
              setActiveKey={setActiveKey}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
</script>
<style lang="less">
@import url('../style/index.less');
</style>
