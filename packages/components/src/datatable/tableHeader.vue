<template>
  <component :is="render"></component>
</template>
<script setup lang="jsx">
import {Breadcrumb} from 'ant-design-vue'
import AdvanceSearch from './lib/AdvanceSearch'
import {
  AdSearch,
  ConditionSearch,
  QuickSearch,
  RangeSearch
} from '..'
import { Teleport } from 'vue'
import { resolveInnerComponent } from '../../utils/resolveComponent';

const props = defineProps({
  hideAdBtn: {
    type: Boolean
  },
  buttonFixed: {
    type: Boolean,
    default: false
  },
  params: {
    type: Object
  },
  openAdSearch: {
    type: Boolean,
    default: false
  },
  breadCrumbList: {
    type: Array
  },
  breadCrumbVisible: {
    type: Boolean
  },
  adSearchColumn: {
    type: Number
  },
  size: {
    type: String
  },
  clearBtn: {
    type: Boolean
  },
  multiFieldSort: {
    type: Boolean,
  },
  closeSelection: {
    type: Boolean,
    default: false
  },
  headerComponents: {
    type: Array,
    default: []
  },
  selectedRows: {
    type: Array,
    default: []
  },
  dataSource: {
    type: Array,
    default: []
  },
  overlayList: {
    type: Array,
    default: []
  },
  sortfields: {
    type: Array,
    default: []
  },
  colElements: {
    type: Array,
    default: []
  },
  filters: {
    type: Array,
    default: []
  },
  filterChange: {
    type: Array,
    default: []
  },
  resetFun: Function,
  quickSearch: Function,
  autoSearch: Function,
  adSearchRequest: Function,
  adSearchFun: Function,
  setFilters: Function,
  adSearchTermOnChange: Function,
  breadCrumbClick: Function,
  filterTemplate: {
    type: Object,
    default: {}
  },
  dict: {
    type: Object,
    default: {}
  },
  filterItemTemplate: {
    type: Object,
    default: {}
  },
  footVisible: {
    type: Boolean,
    default: true
  },
  adSearchTerm: {
    type: Object,
    default: {}
  },
  rangeSearchOption: {
    type: [Boolean, Object],
    default: false
  },
  mockData: Object,
  handleCustom: {
    type: Object
  },
  shouldRefresh: {
    type: Boolean,
    default: false
  },
  changeShouldRefresh: Function,
  autoSearchVisible: {
    type: Boolean,
    default: true
  },
  overlayItemNum: {
    type: Number,
    default: 10
  },
  isConditionSearch: {
    type: Boolean,
    default: false
  },
  customSearch: {
    type: Boolean,
    default: true
  },
  enableButtonBar: {
    type: Boolean,
    default: true
  },
  btnAlign: {
    type: String,
    default: 'left'
  },
  buttonOffsetLeft: {
    type: [String, Number],
    default: 0
  },
  buttonOffsetTop: {
    type: [String, Number],
    default: 0
  },
  adBtnOnChange: {
    type: Function
  },
  hideQuickSearch:{
    type:Boolean
  },
  //是否正在加载列表数据
  loading:{
    type:Boolean
  }
})

const state = reactive({
  quickSearchSelect: '',
  openAdSearch: props.openAdSearch,
  btnAlign: props.btnAlign,
  quickSearchWidth: 0,
  hideQuickSearch: props.hideQuickSearch
})
const quickSearchRef = ref(null)
const advanceSearchRef = ref(null)
const wrapper = ref(null)

const buttonWidth = computed(() => {
  if (typeof props.buttonOffsetLeft === 'string') {
    const tempOffset = parseFloat(props.buttonOffsetLeft.split('%')[0] || 0);
    return `calc(${100 - tempOffset - 3}% - 35px)`;
  }
  return `calc(100% - ${props.buttonOffsetLeft + 35}px)`;
});

watch(() => props.openAdSearch, (openAdSearch) => {
  state.openAdSearch = openAdSearch
})
watch(() => props.btnAlign, (align) => {
  state.btnAlign = align
})
watch(() => props.adSearchTerm, (newAdSearchTerm, oldAdSearchTerm) => {
  if (JSON.stringify(toRaw(newAdSearchTerm)) !== JSON.stringify(toRaw(oldAdSearchTerm))) {
    advanceSearchRef.value?.setValue(toRaw(newAdSearchTerm))
  }
})
watch(() => props.hideQuickSearch, (search) => {
  state.hideQuickSearch = search
})

const {_prefix} = inject('GLOBAL_CONFIG', {})

let _this = getCurrentInstance().proxy


onMounted(() => {
  let quickWidth = quickSearchRef?.value?.getInstance()?.offsetWidth
  if (quickWidth) {
    state.quickSearchWidth = quickWidth + 2
  }
})
const setQuickSearchSelect = (value) => {
  state.quickSearchSelect = value
}

const _checkDisabled = (item) => {
  if (typeof item?.props?.disabled === 'function') {
      return item.props.disabled({...props, ...state})
  } else if (typeof item?.props?.disabled === 'boolean') {
    return item.props.disabled
  }
  return false
}

const _checkShow = (item) => {
  if (typeof item?.props?.show === 'function') {
      return item.props.show({...props, ...state})
  } else if (typeof item?.props?.show === 'boolean') {
    return item.props.show
  }
  return true
}

const _renderBtnContainer = () => {
  if (!props.enableButtonBar) return null;
  return props.headerComponents.map((Item) => {
    if (Item?.props?.isTemplate) {
      return resolveInnerComponent(Item, {...Item.props, show: _checkShow(Item), disabled: _checkDisabled(Item)})
    }
    return <Item show={_checkShow(Item)} disabled={_checkDisabled(Item)}/>
  })
};

const _renderAdSearch = (params) => {
  return (
      <div class={`${_prefix}-data-table-adSearch-container`}>
        {props.rangeSearchOption ?
            <RangeSearch
                adSearchColumn={props.adSearchColumn}
                adSearchTerm={props.adSearchTerm}
                rangeSearchOption={props.rangeSearchOption}
                filters={props.filters}
                dict={props.dict}
                open={state.openAdSearch}
                adSearchRequest={props.adSearchRequest}
                adSearchTermOnChange={props.adSearchTermOnChange}
                colElements={props.colElements}
                filterTemplate={props.filterTemplate}
                filterItemTemplate={props.filterItemTemplate}
                footVisible={props.footVisible}
                clearBtn={props.clearBtn}
                params={params}
            /> :
            <AdSearch
                adSearchColumn={props.adSearchColumn}
                filters={props.filters}
                adSearchTerm={props.adSearchTerm}
                dict={props.dict}
                open={state.openAdSearch}
                adSearchRequest={props.adSearchRequest}
                adSearchTermOnChange={props.adSearchTermOnChange}
                colElements={props.colElements}
                filterTemplate={props.filterTemplate}
                filterItemTemplate={props.filterItemTemplate}
                footVisible={props.footVisible}
                clearBtn={props.clearBtn}
                params={params}
                filterChange={props.filterChange}
                resetFun={props.resetFun}
            />
        }

      </div>
  );
};

const _renderConditionSearch = (params) => {
  return (
      <div class={`${_prefix}-data-table-adSearch-container`}>
        <ConditionSearch
            adSearchColumn={props.adSearchColumn}
            filters={props.filters}
            mockData={props.mockData}
            setFilters={props.setFilters}
            adSearchTerm={props.adSearchTerm}
            dict={props.dict}
            open={state.openAdSearch}
            adSearchRequest={props.adSearchRequest}
            adSearchTermOnChange={props.adSearchTermOnChange}
            colElements={props.colElements}
            filterTemplate={props.filterTemplate}
            filterItemTemplate={props.filterItemTemplate}
            footVisible={props.footVisible}
            clearBtn={props.clearBtn}
            params={params}
        />
      </div>
  );
};

const _renderBreadCrumb = (list) => {
  const listItems = list.map((item) => {
    return <Breadcrumb.Item>
      <span onClick={() => props.breadCrumbClick(item)}>{item.fileName}</span>
    </Breadcrumb.Item>
  })
  return (
      <div class={`${_prefix}-data-table-breadcrumb`} style={{padding: "3px 0 0 4px"}}>
        <Breadcrumb>
          <Breadcrumb.Item>
            <span onClick={() => props.breadCrumbClick("index")}>全部文件</span>
          </Breadcrumb.Item>
          {listItems}
        </Breadcrumb>
      </div>
  )
}

const render = () => {
  if(props.headerComponents.length===0&&props.filters.length==0){
    return null
  }
  const Element =
      <div
      ref={wrapper}
      class={props.buttonFixed ? `${_prefix}-data-table-buttons-fixed` : `${_prefix}-data-table-buttons-common`}
      style={{
        top: props.buttonFixed ? props.buttonOffsetTop : '0px',
        left: props.buttonFixed ? props.buttonOffsetLeft : '0px',
        width: props.buttonFixed ? buttonWidth.value : '100%',
        padding:'4px 16px 0px 16px'
      }}
  >
    <div class={`${_prefix}-data-table-buttons`} style={{flexDirection: state.btnAlign === 'right' ? 'row-reverse': 'row',alignItems:'center'}}>
      {props.headerComponents?.length > 0 || _this?.$slots?.default ?
          <div style={{width: `calc(100% - 310px)`}}>
            <div class={`${_prefix}-data-table-btn-container`}
            style={{justifyContent: state.btnAlign === 'right' ? 'flex-end' : 'flext-start'}}>
              {_renderBtnContainer()}
              {_this.$slots.default && _this.$slots.default()}
            </div>
          </div> : <div/>}
      <QuickSearch
          ref={quickSearchRef}
          handleCustom={props.handleCustom}
          filters={props.filters}
          mockData={props.mockData}
          size={props.size}
          quickSearch={props.quickSearch}
          autoSearch={props.autoSearch}
          shouldRefresh={props.shouldRefresh}
          changeShouldRefresh={props.changeShouldRefresh}
          autoSearchVisible={props.autoSearchVisible}
          overlayList={props.overlayList}
          overlayItemNum={props.overlayItemNum}
          adBtnState={state.openAdSearch}
          hideAdBtn={props.hideAdBtn}
          hideQuickSearch={state.hideQuickSearch}
          adBtnOnChange={data => { state.openAdSearch = data; props.adBtnOnChange && props.adBtnOnChange(data) }}
          isConditionSearch={props.isConditionSearch}
          selectValue={state.quickSearchSelect}
          setQuickSearchSelect={setQuickSearchSelect}
          loading={props.loading}
      />
      {props.multiFieldSort && props.sortfields.length &&
      <MultiSort sortfields={props.sortfields}/> || null}
    </div>
    {/* 高级查询，此处存在三类查询，按顺序：可自定义高级查询、定制版条件查询、通用查询； */}
    {props.hideAdBtn?'':props.customSearch ?
        <AdvanceSearch
            ref={advanceSearchRef}
            prefix={_prefix}
            // adSearchColumn={adSearchColumn} //暂时无用
            filters={props.filters}
            adSearchTerm={props.adSearchTerm}
            dict={props.dict}
            open={state.openAdSearch}
            adSearchRequest={props.adSearchRequest}
            adSearchFun={props.adSearchFun}
            // adSearchTermOnChange={this._adSearchTermOnChange} //无效
            /**
                 * 列表有效列，即高级查询可选项
                * isShow，是否展示查询选项
                *
                * 待定：
                * elementUIHint.visible 列是否可见，是否扩展至高级查询可选项；默认可见不可见列都可以作为查询项目
                * bindFor、code值不一致，以哪个字段值作为默认查询项目
                * **/
            filterCols={(() => {
              const defaultFilterKeys = props.filters.reduce((p, c) => {
                return p.concat(c.bindFor !== c.code ? c.bindFor : c.bindFor);
              }, []);
              let arr = [];
              defaultFilterKeys.forEach(item => {
                arr.push({...props.colElements.find(it => it.code === item),isShow:true});
              })
              return arr
            })()}
            filterTemplate={props.filterTemplate}
            filterItemTemplate={props.filterItemTemplate}
            footVisible={props.footVisible}
            clearBtn={props.clearBtn}
            quickSearchRef={quickSearchRef}
            // params={props.params} // 暂时无用
            filterChange={props.filterChange} //暂未实现
            resetFun={props.resetFun}
        />
        : props.isConditionSearch ? _renderConditionSearch(props.params) : _renderAdSearch(props.params)
    }
    {props.breadCrumbVisible && _renderBreadCrumb(props.breadCrumbList)}
  </div>;
  {
    const paramStr = decodeURIComponent(atob(window.location.href.split('?')[1]))
    const param = paramStr ? JSON.parse(paramStr) : {}
    if (props.buttonFixed) {
      //注意teleport用法
      return <Teleport to={`#${param.__id}`}>
        <Element/>
      </Teleport>
    } else {
      return <Element/>
    }
  }
};
</script>
