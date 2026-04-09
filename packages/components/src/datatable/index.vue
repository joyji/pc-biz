<template>
  <template v-if="state.columns.length===0">
    <a-spin>
      <div style="width: 100%; height: 300px; background: rgb(244, 245, 249)">
      </div>
    </a-spin>
  </template>
  <template v-else>
    <div
        :style="{ ...props.containerStyle, position: 'relative' }"
        :key="tableThis.tableId"
        ref="tableInstance"
        :class="`ro-basicTable`"
        :id="tableThis.tableId"
        @click="configHotKeys"
    >
      <TableHeader
          ref="tableHeader"
          v-bind="props"
          :hideQuickSearch="props.hideQuickSearch || hideQcSearch"
          :btnAlign="state.btnAlign"
          :filters="state.filters"
          :openAdSearch="state.openAdSearch"
          :headerComponents="state.headerComponents"
          :selectedRows="state.selectedRows"
          :dataSource="state.dataSource"
          :overlayList="state.overlayList"
          :sortfields="state.sortfields"
          :colElements="tableThis.colElements"
          :quickSearch="_quickSearchRequest"
          :autoSearch="_getAutoSearchDataList"
          :adSearchRequest="_adSearchRequest"
          :adSearchFun="props.adSearchFun"
          :clearAdvanceAdSearchParams="_clearAdvanceAdSearchParams"
          :setFilters="tableApi.setFilters"
          :filterTemplate="state.filterTemplate"
          :filterItemTemplate="state.filterItemTemplate"
          :footVisible="state.filterFootVisible"
          :dict="state.dict"
          :adSearchTerm="state.adSearchTerm"
          :adSearchTermOnChange="_adSearchTermOnChange"
          :mockData="tableThis.mockData"
      >
        <template v-if="$slots.buttons">
          <slot name="buttons" :state="state" :table="tableThis.table"></slot>
        </template>
      </TableHeader>
      <div
          v-if="props.showHeaderTips"
          style="margin: 0 6px 10px 6px; border-radius: 8px; border: 1px solid #FFF1B8; padding: 9px 13px; background-color: #FFFBE6; display: flex; align-items: center;"
      >
        <Icon type="gy-detector-warn"/>
        <span style="margin-left: 9px;">
          已选中 {{ tableApi.getAllSelectedRows().length || 0 }} 条数据，{{ state.headerTips }}
        </span>
      </div>
      <!-- v-bind="filterProps(props, ['onChange'])"      
      @expand="props.onExpand"       
      :expandedRowKeys="props.expandedRowKeys"
      :expandedRowRender="props.expandedRowRender" 
      :expandIcon="props.expandIcon||''"
            -->

      <template v-if="!props.hideBody">
        <a-table bordered
            v-bind="filterProps(props, ['onChange'])"   
            :="attrs" 
            :class="_getClassName(
              state.editMode,
              state.filters,
              state.headerComponents,
              _prefix
            )"
            :size="props.size || 'small'"
            :loading="state.loading"
            :columns="renderColumns"
            :dataSource="state.dataSource"
            :rowKey="(record) => record[props.majorKey]"
            :renderEmpty="state.emptyText"
            :components="tableComponents"
            :scroll="_getScrollInfo"
            :pagination="pagination"
            :rowClassName="(record,index) => (index % 2 === 1 ? 'ro-table-striped': null)"
            :rowSelection="rowSelection"
            :title="state.title"
            @change="_handleTableChange"  
            @resizeColumn="_handleColumnResize"

        ></a-table>
      </template>
    </div>
  </template>
</template>

<script setup lang="jsx">
import {h, inject, nextTick, onBeforeUnmount, onUnmounted, watch, watchEffect, useAttrs} from "vue";
import {Tooltip} from "ant-design-vue";
import {useAppStore} from '@/stores/app'
import {props as importedProps} from "./props";
import useTableApi from "./hooks/useTableApi";
import {_checkInter, _getMultiSelectTreeDataMap, _multiSelectInnerData, formatDate} from "./tool";
import {getComponentLangData} from "../../utils/lang";
import * as dataForm from "../../utils/dataform";
import md5 from "md5";
import {cache, eventBus, objectFuncs} from "@amix/tools"
import {DevelopConsole, Modal, Icon} from "../components";
import {isEmpty} from "@amix/tools/src/utils";
import TableHeader from "./tableHeader";
import SimpleCell from "./SimpleCell.vue"
import EditableCell from "./editableCell";
import {resolveInnerComponent} from "../../utils/resolveComponent";
import {compareObj} from "../../utils/func";
import Sortable from "sortablejs";
import * as assistTool from "./assistTool";
import hotkeys from "hotkeys-js";
import {stringify} from 'flatted'; //处理object对象内部存在循环引用，导致无法使用JSON.stringify
import { debounce } from "@amix/tools/src/utils.js";


defineOptions({
  name: "RoDataTable",
});
const {getValue,filterProps} = objectFuncs
const { dataTableNowrap, _prefix, exportExcel } = inject("GLOBAL_CONFIG", {});
let _this = getCurrentInstance().proxy;
const tableInstance = ref(null);
const tableHeader = ref(null);
const props = defineProps(importedProps);
const attrs = useAttrs();
const store = useAppStore();

const printCompose = inject('printCompose', {})
const {isModal,autoScroll} = inject('modalContext',{})

let tableThis = {
  tableId: '',
  colElements: [],
  cols: null,
  initData: [],
  advanceSearchParams: props.adSearchTerm,
  searchType: Object.keys(props.adSearchTerm).length > 0 ? 'ad' : undefined,
  selectedRowsStore: new Map(),
  dataset:{
    dataFormId: props.dataFormId,
    params: props.params,
  },
  noValidateChanges: [],
  itemHThis: 36,
  viewHThis: 360,
  isModalThis: props.disableAutoScroll ? false : isModal || props.isModal,
  autoScrollThis: props.disableAutoScroll ? false : autoScroll || props.autoScroll,
  validates: {},
  flag: false
}

const state = reactive({
  pageIndex: 0,
  pageSize: props.pageSize,
  totalCount: 0,
  dataSource: [],
  columns: [],
  loading: false,
  dict: {},
  filters: [],
  adSearchTerm: props.adSearchTerm,
  selectedRowKeys: props.selectedRowKeys || [],
  selectedRows: [],
  editModeRows: props.editModeRows,
  readonlyModeRows: props.readonlyModeRows,
  editMode: props.editMode,
  editModeColumns: props.editModeColumns,
  openAdSearch: props.openAdSearch,
  filterFootVisible: true,
  headerComponents: [],
  validateResult: [],
  sorter: {},
  cellEdit: props.cellEdit,
  cellReadyOnly: props.cellReadyOnly,
  code: "",
  sortfields: [],
  overlayList: [],
  columnTemplateArr: [],
  tableFooter: null,
  footer: null,
  subTotal: new Map(),
  emptyText: "暂无数据",
  btnAlign: "left", // 按钮布局方式默认左对齐
  rowStyle: {},
  rowClass: {},
  cellStyle: {},
  defaultExpandAllRows: props.defaultExpandAllRows,
  requestData: props.requestData,
  scroll: {x: true},
  closeSelection: props.closeSelection,
  headerTips: '点击上方按钮把它移到已选区域吧。',
  metaInfo: null,
  showContextMenu:false,//是否展示talbe的右键菜单
  isFirstLoad:true,//列表是否首次加载
});

const hotKeyId = computed(() => {
  return tableThis.tableId || Math.uuid();
})

const hideQcSearch = computed(() => {
  return state.filters.every(ft => !ft.quick)
})

const scrollConfig = computed(() => {
  return tableThis.autoScrollThis ? state.scroll : {
    x: true,
    ...props.scroll,
  };
})

// 设置表格滚动区域
const _getScrollInfo=computed(()=>{
  let _scroll={};
 
  //冻结表头
  if(tableThis.autoScrollThis){
    _scroll={...state.scroll};
    
    return _scroll
  }else{
    //不是冻结表头的情况
    if(props.resizable){
      _scroll={x:props.scroll?.x||'max-content',y:state.scroll.y||props.scroll?.y};
    }else{
      _scroll={ x: true,...props.scroll}
    }
    return _scroll
  }
})
const rowSelection = computed(() => {
  if (!state.closeSelection && !printCompose.isPrint) {
    if (props.selectionType === "multiple") {
      return {
        type: props.type ? props.type : "checkbox",
        selections: props.selections,
        selectedRowKeys: props.getCheckboxProps
            ? checkSelectKey(props.crossPageSelect ? state.selectedRowKeys : state.selectedRowKeys)
            : (props.crossPageSelect ? state.selectedRowKeys : state.selectedRowKeys),
        onChange: _rowOnChange,
        onSelect: onSelect,
        getCheckboxProps: props.getCheckboxProps,
        onSelectAll: props.onSelectAll,
        onSelectInvert: props.onSelectInvert,
        defaultExpandAllRows: state.defaultExpandAllRows,
        fixed: true,
        preserveSelectedRowKeys: props.crossPageSelect
      }
    } else {
      return {
        type: 'radio',
        selections: props.selections,
        selectedRowKeys: props.getCheckboxProps
            ? checkSelectKey(props.crossPageSelect ? state.selectedRowKeys : state.selectedRowKeys)
            : (props.crossPageSelect ? state.selectedRowKeys : state.selectedRowKeys),
        onChange: _rowOnChange,
        getCheckboxProps: props.getCheckboxProps,
        onSelectAll: props.onSelectAll,
        onSelectInvert: props.onSelectInvert,
        defaultExpandAllRows: state.defaultExpandAllRows,
        fixed: true,
        preserveSelectedRowKeys: props.crossPageSelect
      }
    }
  } else {
    return null
  }
})

const pagination = computed(() => {
  if (props.showPagination && props.pageSize !== 0) {
    return {
      pageSizeOptions: props.pageSizeOptions,
      showSizeChanger: props.showSizeChanger,
      showQuickJumper: props.showQuickJumper,
      defaultCurrent: 1,
      total: state.totalCount,
      pageSize: state.pageSize,
      current: state.pageIndex + 1,
      // onShowSizeChange:this._pageSizeChange
      showTotal: props.showTotal
          ? (total, range) => `共${total}项`
          : undefined,
    }
  }
  return false;
})

const renderColumns = computed(() => {
  return state.columns.map((col) => {
     //列允许伸缩(禁用编辑时，才可以使用列伸缩)
     if(col && props.resizable && !props.editMode){
      col.resizable=true;   
      //允许列伸缩全局开放后，复杂table && autoScroll=true时，解决前端setColumnWidth不生效问题。
      if(col.width && col.width!='auto' && col.colSource?.elementUIHint)  {
        if(col.colSource?.elementUIHint?.htmlStyle && JSON.parse(col.colSource.elementUIHint.htmlStyle)){
          let oldStyle=col.colSource.elementUIHint.htmlStyle || '{}';
          let newStyle={...JSON.parse(oldStyle),width:col.width};                  
          col.colSource.elementUIHint.htmlStyle=JSON.stringify(newStyle);
        }
        //dataTable 改为template之后，此处的设置会导致初始化列表中未设置列宽的字段宽度不正确
        // else{
        //   col.colSource.elementUIHint.htmlStyle =JSON.stringify({width:col.width});
        // }
      } 
    }
    if(col.key==="__i"){
      return ({
        ...col,
        customRender: ({ text, record, index }) => {
          return col.render && col.render(text, record, index,state.pageSize,state.pageIndex);
        }
      })
    } 
    return ({
      ...col,
      customRender: ({ text, record, index }) => {
        return col.customRender
            ? col.customRender({ text, record, index })
            : col.render && col.render(text, record, index);
      }
    }) 
  })
  .filter((c) => {
    if (printCompose.isPrint) {
      return !printCompose.filterColumns.includes(c.key);
    }
    return true;
  })
})
// const _renderTableCell = (record, context) => {
//   return (
//     <>
//       <td
//         class={`${record.class}`}
//         {...filterProps({ ...record, ...context.attrs }, ["onMouseenter", "onMouseleave"])}
//       >
//         {context.slots.default()}
//       </td>
//     </>
//   );
// };
const tableComponents = computed(() => {
  return (
    props.headerCell || props.showDiff)? {
    table: _renderTable,
    body: {
      wrapper: _getBodyWrapper,
      row:_renderTableRow,
      // cell: _renderTableCell,//多次打开列表后，内存无法回收
    },
    header: {
      // wrapper: _renderHeaderWrapper,
      row: _renderTableHeaderRow,
      // cell: ResizeableTitle,
    },
  }:undefined;
})


const _getDataList = (dataFormId, params, index = state.pageIndex, size = state.pageSize, scParam) => {
  state.loading = true;
  let tempScParam = scParam
      ? { ...(Object.keys(scParam).length > 0 ? scParam : tableThis.advanceSearchParams || {}) }
      : {};
  if (tableThis.searchType === "quick") {
    if (tableThis.quickParam) {
      tempScParam = {
        __quick: tableThis.quickParam,
      };
    } else {
      tempScParam = {};
    }
  }

  const dataArray = props.rangeSearchOption
      ? [
        dataForm.queryDataList(
            dataFormId,
            serializeParam(params || "1=1") || "1=1",
            updateSorterParam(state.sorter) || "1=1",
            index,
            size,
            tempScParam,
            props.contextPath
        ),
      ]
      : [
        dataForm.getDataList(
            props.dataFormDataList,
            dataFormId,
            serializeParam(params || "1=1") || "1=1",
            updateSorterParam(state.sorter) || "1=1",
            index,
            size,
            tempScParam,
            props.contextPath
        ),
      ];
  if (props.compareParams) {
    dataArray.push(
        dataForm.getDataList(
            props.dataFormDataList,
            props.compareParams.dataFormId,
            serializeParam(props.compareParams.params || "1=1") || "1=1",
            updateSorterParam(state.sorter) || "1=1",
            index,
            size,
            tempScParam,
            props.contextPath
        )
    );
  }
  return new Promise((resolve, reject) => {
    Promise.all(dataArray)
        .then((result) => {
          // 页面打开后立刻关闭，组件已销毁请求才完成，添加判断避免报错
          if (!tableApi) {
            return
          }
          const res = result[0] && typeof result[0] === "string" ? JSON.parse(result[0]) : result[0];
          const selectItems = props.crossPageSelect
              ? tableApi.getAllSelectedRows()
              : tableApi.getSelectedRows();
          const dataList = (res.body && formatDate(res.body.dataList)) || [];
          const rowsTemp = dataList
              .map((itemR) =>
                  Object.assign(
                      {},
                      selectItems.find((itemS) => itemS[props.majorKey] === itemR[props.majorKey])
                  )
              )
              .filter((item) => Object.keys(item).length !== 0);
          const rowKeysTemp = rowsTemp.map((item) => item[props.majorKey]) || [];
          if (tableThis.flag) {
            let dict = {}
            if (res?.dictMapping) {
              Object.keys(res.dictMapping).map(item=>{
                dict[item] = res.dict[res.dictMapping[item]]
              })
            } else {
              dict = res.dict
            }

            state.dict = dictI18n(dict || {}, getComponentLangData?.code);
            state.dataBody = res.body || {};
            state.dataSource = props.refactorData
                ? props.refactorData(addUUID(dataList))
                : addUUID(dataList);
            state.pageIndex = res?.body?.index;
            state.pageSize = res?.body?.size;
            state.totalCount = res?.body?.totalRowCount;
            state.loading = false;
            state.selectedRowKeys = rowKeysTemp;
            state.selectedRows = rowsTemp;
            state.validateResult = state.dataSource.map(() => {
              return { passed: true, records: {} };
            });
            state.code = res.meta.code;
            if(!props.shouldGetMeta){
              if(res.dictMapping){
                let dict = {}
                Object.keys(res.dictMapping).map(item=>{
                  dict[item] = res.dict[res.dictMapping[item]]
                })
                state.dict = dictI18n(dict || {}, getComponentLangData?.code);
              }
              tableThis.colElements = res?.meta?.elements || [];
              const filters = res?.meta?.filters || [];
              useSortCode(filters);
              useSortCode(tableThis.colElements);

              state.columns = columnsHandler(tableThis.colElements,
                  filterTitleChecked,
                  dataFormId,
                  undefined,
                  props.hiddenSerial?'N':'Y'
              );
              state.filters = filtersI18n(
                  filters,
                  tableThis.colElements,
                  getComponentLangData?.dataform || {}
              );
            }
            // 统一处理非第一页无数据，跳转到上一页
            if (state.pageIndex > 0 && !state.dataSource.length) {
              _pageChange(state.pageIndex);
            }
            state.columns = state.columns.map((ele) => {
              if ([].concat(props.mergeColumns || []).includes(ele.key)) {
                return {
                  ...ele,
                  render: (value, row, index) => {
                    return mergeColumns(ele.render, ele.key)(value, row, index);
                  },
                };
              }
              return ele;
            });
          }
          try{
            props?.onBeforeRenderData(state.dataSource);
            tableThis?.table && props?.dataReady(tableThis.table);
          }catch(e){
            console.error(e);
          }
          if(props.canSelect){
            state.closeSelection = false
          }else{
            if(props.closeSelection){
              state.closeSelection = true
            }else{
              if(tableThis.isModalThis){
                state.closeSelection = false
              }else{
                state.closeSelection = state.headerComponents.length === 0;
              }
            }

          }
          tableThis.initData = tableApi.getData();
          if (printCompose.removeInstance) {
            const timeout = setTimeout(() => {
              printCompose.removeInstance(tableThis.tableId);
            });
            clearTimeout(timeout)
          }
          if (props.enableTotal || props.enableSubTotal) {
            tableApi.setTotalValueColumns(); //调用合计小计方法
          }
          resolve();
          // 计算scroll
            calcScroll()
            if(props.canDrag && !props.headerCell){
               nextTick(()=>{
                _handleDragColumns();         
               });  
            }
        })
        .catch((e) => {
          Modal.error({
            okText: getComponentLangData().confirmInter,
            title: getComponentLangData().obtainListDataFailed,
            content: e.message,
          });
          state.loading = false;
          reject(e);
        });
  });
};
// 获取列索引
const getColumnIndex = (element) => {
  const thElements = Array.from(element.parentElement.querySelectorAll('th'));
  return thElements.indexOf(element);
};
//处理table 列拖拽排序
const _handleDragColumns = () => {
    // 初始化列标题拖拽排序
    const header = tableInstance.value?.querySelector('tr');
    // console.log(props.dataFormId+'-拖拽前 state.columns ：',state.columns);
    // console.log(props.dataFormId+'-拖拽前 tableThis.colElements ：',tableThis.colElements);
  if (header && !header.sortableInstance) {
      //支持列拖拽排序，追加tr样式（用来控制鼠标悬浮时，显示拖拽样式）
      header.classList.add('canDrag');
      header.sortableInstance = new Sortable(header, {
          handle: '.ant-table-cell:not([class="ant-table-cell-fix-left"])',
          filter:'.ant-table-cell-fix-left,.ant-table-cell-fix-right',//左右固定列，不允许拖拽
          animation: 500,
          onMove:(evt)=>{
            // 获取目标列和拖动列的索引
            const targetIndex = getColumnIndex(evt.related); 
            
            // 获取固定列数量
            let fixedLeftCount = state.columns.filter(col => col.fixed === 'left').length;
            //如果开启了单选/多选,fixedLeftCount需要加1,fixedRightCount需要减1
            if(!attrs.sonDataForm){
              fixedLeftCount = !state.closeSelection?fixedLeftCount+1:fixedLeftCount;
            }else{
              fixedLeftCount = !state.closeSelection?fixedLeftCount+2:fixedLeftCount;
            }

            let fixedRightCount =state.columns.filter(col => col.fixed === 'right').length;
            fixedRightCount = !state.closeSelection?fixedRightCount-1:fixedRightCount;

            const totalColumns = state.columns.length;
            
            // 禁止拖动到固定列区域
            return !(
              targetIndex < fixedLeftCount || 
              targetIndex >= totalColumns - fixedRightCount
            );
          },
          //拖动动作结束的时候，执行列的位置交换
          onEnd: debounce((evt) => {
            const {oldIndex,newIndex}=evt; 
            console.log('onEnd evt:',evt);

            // #region 同步更新tableThis.colElement 中的顺序，确保列拖拽后操作列伸缩、分页，不影响列的顺序
            const newColumns = [...state.columns];
            let actualOldIndex=oldIndex;
            let actualNewIndex=newIndex;
            
            //非父子嵌套列表
            if(!attrs.sonDataForm){
               //非父子列表，开启了可选（单选/多选）
              if(!state.closeSelection){
                actualOldIndex=oldIndex-1;
                actualNewIndex=newIndex-1;
              }
            }else{
              //父子嵌套列表
               actualOldIndex=oldIndex-1;
               actualNewIndex=newIndex-1;

               if(!state.closeSelection){ //父子嵌套列表开启了可选（单选/多选）
                actualOldIndex=actualOldIndex-1;
                actualNewIndex=actualNewIndex-1;
               }
            }
            
            const oldColumn = newColumns[actualOldIndex];
            const newColumn = newColumns[actualNewIndex];

            if (!oldColumn || !newColumn) return;

            // 2. 在 tableThis.colElements 中查找对应 code 的索引
            const oldColElementIndex = tableThis.colElements.findIndex(col => col.code === oldColumn.key);
            const newColElementIndex = tableThis.colElements.findIndex(col => col.code === newColumn.key);
            // console.log(props.dataFormId+'--oldColElementIndex: ', oldColElementIndex, 'newColElementIndex: ', newColElementIndex, 'state.columns.oldColumn: ', oldColumn, 'state.columns.newColumn: ', newColumn);

            // 3. 如果找不到或索引相同，则跳过
            if (oldColElementIndex === -1 || newColElementIndex === -1 || oldColElementIndex === newColElementIndex) {
              return;
            }

            // 4. 更新 tableThis.colElements 的顺序，确保列拖拽后操作列伸缩、分页，不影响列的顺序
            const newColElements = [...tableThis.colElements];
            const [movedElement] = newColElements.splice(oldColElementIndex, 1);//移除
            // console.log(props.dataFormId+'-需要移除掉的列--movedElement: ', movedElement);
            newColElements.splice(newColElementIndex, 0, movedElement);//插入
            // console.log(props.dataFormId+'-位置移动之后的--newColElements: ', newColElements);
            // 5. 更新 sortCode 以保持顺序一致性
            const updatedColElements = newColElements.map((ele, index) => ({
              ...ele,
              sortCode: index
            }));
            tableThis.colElements=[...updatedColElements];
            
            let cols=columnsHandler(updatedColElements,filterTitleChecked,props.dataFormId,undefined,props.hiddenSerial ? 'N' : 'Y')
            
            state.columns=[...cols]

            // console.log(props.dataFormId+'-拖拽后 state.columns ：',state.columns);
            // console.log(props.dataFormId+'-拖拽后 tableThis.colElements ：',tableThis.colElements);

            //#endregion
          },500)
      });
  }
}
const clearSelectRows = () => {
  state.selectedRowKeys = []
  state.selectedRows = []
  tableThis.selectedRowsStore.clear();
};

const refresh = (paramsX, pageIndexX) => {
  if(!tableThis?.dataset) return; //健壮性处理：列表关闭后，在外部调用列表刷新时报错
  const { params, dataFormId } = tableThis.dataset;
  clearSelectRows()
  return _getDataList(dataFormId, paramsX || params, pageIndexX!==undefined?pageIndexX: state.pageIndex, state.pageSize,tableThis.advanceSearchParams);
};


const useSortCode = (array) => {
  return array.sort((v1, v2) => {
    if (v1.sortCode && v2.sortCode) {
      return v1.sortCode.valueOf() - v2.sortCode.valueOf()
    }
    return 0
  })
}

const columnsHandler = (columns, filterTitleChecked, dataformId, titleFilterValue, withColumnFilter='Y') => {
  let filtCol = columns && columns.filter(column => column.elementUIHint.visible) || [];
  let flag = false;
  columns && columns.forEach(item => {
    if (item.elementUIHint.visibleData) {
      flag = true;
    }
  });
  if (flag) {
    filtCol = filtCol.filter(column => column.elementUIHint.visibleData) || [];
  }
  useSortCode(filtCol);
  filtCol = filtCol.map((column) => {
    let htmlStyle = {};
    try {
      htmlStyle = (column.elementUIHint.htmlStyle && JSON.parse(column.elementUIHint.htmlStyle))
          || {};
    } catch (e) {
      Modal.error({
        title: getComponentLangData().fieldInter,
        content: `${column.name}[${column.code}]${column.elementUIHint.htmlStyle}`,
      });
    }

    if (props.filterItems && Object.keys(props.filterItems).includes(column.code)) {
      return {
        title: getValue({}, column.nameI18nCode || '') || column.name,
        dataIndex: column.code,
        key: column.code,
        sortCode: column.sortCode,
        sorter: column.sortable,
        filters: props.filterItems[column.code],
        filterMultiple: props.filterMultiple[column.code],
        align: htmlStyle.align || getDefaultAlignStyle(column),
        width: column.width||setTableCellWidth(htmlStyle, column),
        // width: htmlStyle.width && Number(htmlStyle.width) || getDefaultWidthStyle(column),
        render: (text, record, index) => _renderColumns(isEmpty(text) ? column.defaultValue : text,
            column.elementUIHint.editStyle, record, index, column),
        colSource: column,
        fixed:column.fixed
      };
    }

    return {
      title: getValue(getComponentLangData?.dataform || {}, column.nameI18nCode || '') || column.name,
      dataIndex: column.code,
      key: column.code,
      sortCode: column.sortCode,
      sorter: column.sortable,
      align: htmlStyle.align || getDefaultAlignStyle(column),
      width: column.width||setTableCellWidth(htmlStyle, column),
      // // width: htmlStyle.width && Number(htmlStyle.width) || getDefaultWidthStyle(column),
      render: (text, record, index) => _renderColumns(isEmpty(text) ? column.defaultValue : text,
          column.elementUIHint.editStyle, record, index, column),
      colSource: column,
      fixed:column.fixed
    };
  });
  filtCol = transformColumns(divideIntoGroups(filtCol), 'group').map((item) => {
    if (item.children) {
      return {
        ...item,
        children: transformColumns(item.children, 'subGroup'),
      };
    }
    return item;
  });
  if (props.disIndexColumn) {
    return filtCol;
  }
  let filterTitle = columns.filter(fit => fit.elementUIHint.visible === true).map(item => {
    return {
      'title': getValue(getComponentLangData?.dataform || {}, item.nameI18nCode || '') || item.name, // 国际化代码
      'key': item.code
    }
  });
  if(withColumnFilter === 'Y'){
    filtCol.unshift(columnFilter(filterTitle, filterTitleChecked, dataformId, titleFilterValue));
  }
  return filtCol;
};

const _renderColumns = (text, comp, record, index, column) => {
  const keyArr = state.editModeRows.map(item => item[props.majorKey || '__key']);
  const keyArrRead = state.readonlyModeRows.map(item => item[props.majorKey || '__key'])
  let editMode = state.editMode;
  if (!record[column.code] && text) {
    record[column.code] = text
  }
  const code = record?.[props.majorKey || '__key'] + '';
  if (column.code === props.majorKey || column.elementUIHint.readonly) editMode = false;
  else {
    if (keyArr.includes(code)) editMode = true;
    else if (state.editModeColumns.includes(column.code)) editMode = true;
    if (keyArrRead.includes(code)) editMode = false;
    else if (state.readonlyModeRows.includes(column.code)) editMode = false;
  }
  if (state.cellEdit.has(code) && state.cellEdit.get(code).includes(column.code)) editMode = true;
  if (state.cellReadyOnly.has(code) && state.cellReadyOnly.get(code).includes(column.code)) editMode = false;
  const elementUIHint = {
    ...column.elementUIHint,
    decimalDigits: column.decimalDigits,
    multiplier: column.multiplier
  };
  if (_this.$slots[column.code]) {
    return _this.$slots[column.code](text, record, index, column)
  }
  if(props.simpleTable){
      return (
          <SimpleCell
          key={`${index}-${column.code}`}
          id={column.code + index}
          record={record}
          disabledContainer={props.disabledContainer}
          elementUIHint={elementUIHint}
          comp={comp}
          column={column}
          editable={false}
          tipsLangData={getComponentLangData?.tips || {}}
          placeholderLangData={getComponentLangData?.placeholder || {}}
          value={text}
          onChange={value => _updateRowsHandler(value, record, index, column)}
          options={state.dict[column.code]}
          help={state?.validateResult?.[index]?.records?.[column.code]}
          item={{
              ...column,
              onNoValidateChange: value => _onNoValidateChange(value[column.code], record, index, column)
          }}
          param={{ params: props.params, dataFormId: props.dataFormId }}
          width={column.width}
      />
      );
  } 
  return (
      <EditableCell
          key={`${index}-${column.code}`}
          record={record}
          id={column.code + index}
          disabledContainer={props.disabledContainer}
          elementUIHint={elementUIHint}
          comp={comp}
          column={column}
          editable={editMode && ! printCompose.isPrint}
          tipsLangData={getComponentLangData?.tips || {}}
          placeholderLangData={getComponentLangData?.placeholder || {}}
          value={text}
          onChange={value => tableApi.updateRowsHandler(value, record, index, column)}
          options={state.dict[column.code]}
          help={state?.validateResult?.[index]?.records?.[column.code]}
          item={{
            ...column,
            onNoValidateChange: value => _onNoValidateChange(value[column.code], record, index, column)
          }}
          param={{ params: props.params, dataFormId: props.dataFormId }}
          width={column.width}
      />
  );
};

const _calcSelectedRowsStore = (records, cover = false, isSingle = false) => {
  if(records.length===0){
    tableThis.selectedRowsStore.clear()
    return
  }
  if (isSingle) {
    if (records) {
      if (tableThis.selectedRowsStore.size > 0) {
        tableThis.selectedRowsStore.clear();
      }
      tableThis.selectedRowsStore.set(records[props.majorKey], records);
    } else {
      tableThis.selectedRowsStore.clear();
    }
  } else {
    if (!cover && state.selectedRowKeys.length > records.length) {
      const selectedKeyArr = records.map(item => item[props.majorKey]);
      state.selectedRowKeys.forEach((item) => {
        if (!selectedKeyArr.includes(item)) {
          tableThis.selectedRowsStore.delete(item);
        }
      });
    } else {
      records.forEach((item) => tableThis.selectedRowsStore.set(item[props.majorKey], item));
    }
  }
};

const doSearch = () => _adSearchRequest();

let tableApi = {
  clearSelectRows,
  refresh,
  doSearch
};

let {
  api,
  filterTitleChecked,
  setTitleFilterValue,
  mergeColumns,
  // _renderColumns,     放在useTableApi.jsx中会导致内存泄漏
  // _calcSelectedRowsStore,    放在useTableApi.jsx中会导致内存泄漏
} = useTableApi(props, state, _this, tableThis, {
  refresh,
  columnsHandler,
  _calcSelectedRowsStore
});
tableApi = {
  ...tableApi,
  ...api
};
tableThis.table = tableApi

const checkSelectKey = (selectedRowKeys) => {
  if (!tableThis.disabledRows || !selectedRowKeys.length) {
    return selectedRowKeys;
  }
  tableThis.disabledRows && tableThis.disabledRows.forEach((item) => {
    let index = selectedRowKeys.indexOf(item);
    if (index !== -1) {
      selectedRowKeys.splice(index, 1);
    }
  });
  if (tableThis.isCheck) {
    return selectedRowKeys.concat(tableThis.disabledRows);
  } else {
    return selectedRowKeys;
  }
};

// 增加对分组表格的支持
const _updateRowChange = (keys = [], rows = []) => {
  let tempSelectedRowKeys = [...keys];
  let tempSelectedRows = [...rows];
  if (props.dataTableType === "group") {
    // 如果是分组列表则需要对选中的数据进行特殊处理
    // 判断当前点击的是哪一个多选框
    const addRowKeyCount = tempSelectedRowKeys.length - state.selectedRowKeys.length;
    // 去除全选和反选
    if (addRowKeyCount === 1 || addRowKeyCount === -1) {
      // 获取变化的key
      let rowKey = "";
      if (addRowKeyCount === 1) {
        rowKey = tempSelectedRowKeys.filter((k) => !state.selectedRowKeys.includes(k))[0];
      } else {
        rowKey = state.selectedRowKeys.filter((k) => !tempSelectedRowKeys.includes(k))[0];
      }
      const rowData = state.dataSource.filter((d) => d[props.majorKey] === rowKey)[0];
      // console.log(rowData,'rowData')
      if (rowData) {
        // 1.点击的是分组的标题头
        if (rowData.__group) {
          if (addRowKeyCount === -1) {
            // 1.1.取消当前的分组
            const removeSelectedKeys = state.dataSource
                .filter(
                    (d) => d[props.groupIdField] && rowData.__group === d[props.groupIdField]
                )
                .map((d) => d[props.majorKey]);
            tempSelectedRowKeys = tempSelectedRowKeys.filter(
                (k) => !removeSelectedKeys.includes(k)
            );
            tempSelectedRows = tempSelectedRows.filter(
                (r) => !removeSelectedKeys.includes(r[props.majorKey])
            );
          } else {
            // 1.2.选中当前的分组
            const newSelectedRows = state.dataSource.filter(
                (d) =>
                    d[props.groupIdField] &&
                    rowData.__group === d[props.groupIdField] &&
                    !state.selectedRowKeys.includes(d[props.majorKey])
            );
            tempSelectedRowKeys = tempSelectedRowKeys.concat(
                newSelectedRows.map((d) => d[props.majorKey])
            );
            tempSelectedRows = tempSelectedRows.concat(newSelectedRows);
          }
        } else {
          const groupId = rowData[props.groupIdField];
          const groupHeaderData = state.dataSource.filter(
              (d) => d.__temp && d.__group && d.__group === groupId
          )[0];
          if (groupHeaderData) {
            // 2.点击普通的多选框
            if (addRowKeyCount === 1) {
              // 2.1.将当前的标题头增加到选中的数据中
              const allRows = state.dataSource
                  .filter((d) => groupHeaderData.__group === d[props.groupIdField])
                  .map((d) => d[props.majorKey]);
              const checkedFlag = allRows.every((k) => tempSelectedRowKeys.includes(k));
              if (
                  !tempSelectedRowKeys.includes(groupHeaderData[props.majorKey]) &&
                  checkedFlag
              ) {
                tempSelectedRowKeys = tempSelectedRowKeys.concat(
                    groupHeaderData[props.majorKey]
                );
                tempSelectedRows = tempSelectedRows.concat(groupHeaderData);
              }
            } else {
              // 2.2.清除未选中的标题头
              if (tempSelectedRowKeys.includes(groupHeaderData[props.majorKey])) {
                tempSelectedRowKeys = tempSelectedRowKeys.filter(
                    (k) => k !== groupHeaderData[props.majorKey]
                );
                tempSelectedRows = tempSelectedRows.filter(
                    (r) => r[props.majorKey] !== groupHeaderData[props.majorKey]
                );
              }
            }
          }
        }
      }
    }
  }
  if (props.isTreeSelectd) {
    const dataMap = _getMultiSelectTreeDataMap(state.dataSource);
    // 判断是选中还是取消
    let selectedOrCancel = state.selectedRows.length < tempSelectedRows.length;
    // 当前添加的行
    let operateRow, operateRowKeys;
    if (selectedOrCancel) {
      operateRow = tempSelectedRows.filter((el) => {
        return !state.selectedRowKeys.includes(el.__key);
      })[0];
      operateRowKeys = operateRow.__key;
      const innerData = _multiSelectInnerData(true, dataMap, operateRowKeys, {
        tempSelectedRowKeys,
        tempSelectedRows,
      });
      tempSelectedRowKeys = innerData.tempSelectedRowKeys;
      tempSelectedRows = innerData.tempSelectedRows;
    } else {
      //  取消行
      operateRow = state.selectedRows.filter((el) => {
        return !tempSelectedRowKeys.includes(el.__key);
      })[0];
      operateRowKeys = operateRow.__key;
      const innerData = _multiSelectInnerData(false, dataMap, operateRowKeys, {
        tempSelectedRowKeys,
        tempSelectedRows,
        selectedRowKeys: state.selectedRowKeys,
        selectedRows: state.selectedRows,
      });
      tempSelectedRowKeys = innerData.tempSelectedRowKeys;
      tempSelectedRows = innerData.tempSelectedRows;
    }
  }
  return {
    selectedRowKeys: tempSelectedRowKeys,
    selectedRows: tempSelectedRows,
  };
};

//点击checkBox 触发
const _rowOnChange = (keys, rows) => {
  const { selectedRowKeys, selectedRows } = _updateRowChange(keys, rows);
  _calcSelectedRowsStore(selectedRows);
  let beforeSelectRows = JSON.parse(JSON.stringify(selectedRows));
  state.selectedRowKeys = selectedRowKeys;
  state.selectedRows = selectedRows;

  props.onSelectRow?.(state.selectedRowKeys, state.selectedRows,beforeSelectRows);
  //console.log('已选择:', state.selectedRowKeys?.length);
  if (state.subTotal.size) {
    //选中行计算小计合计
    setColumnTotal(state.selectedRows);
  }
};

const onSelect = (record)=>{
  props.rowOnClick&&props.rowOnClick(record)
}

const resizeFunc = () => {
  //列表数据为空的时候，不再重新计算列表的宽度
  if (state.dataSource?.length == 0) {
    return;
  }
  let header = tableInstance.value&&tableInstance.value.getElementsByClassName('ant-table-thead')[0]
  if(header){
    let y = window.innerHeight-header.getBoundingClientRect().top-header.getBoundingClientRect().height-48
    if(tableThis.isModalThis){
      y = y-100
    }
    if(props.minusY){
      y = y-props.minusY
    }
    state.scroll.y = y;
    let body = tableInstance.value&&tableInstance.value.getElementsByClassName('ant-table-body')[0]
    body && (body.style.minHeight= y+'px')
  }
}

const calcTableHeader = () => {
  if (tableHeader.value && tableInstance.value) {
    nextTick(() => {
      const top = tableHeader.value.offsetHeight - 56;
      tableInstance.value.style.paddingTop = `${top < 0 ? 0 : top}px`;
    });
  }
};

const verticalScrollListener=()=> {
  tableThis.observer = new ResizeObserver((entries) => {
    for (let entry of entries) {
      const table  = entry.target?.querySelector('.ant-table');
      const element = entry.target?.querySelector('.ant-table-body');
      if (!element || !table) return;
      const hasVerticalScrollbar = element.scrollHeight > element.clientHeight;
      if (hasVerticalScrollbar) {
        table.id = 'verticalScrollbar'
      } else {
        table.id = 'noVerticalScrollbar'
      }
    }
  })
  tableInstance.value && tableThis.observer.observe(tableInstance.value)
}

const _getClassName = (editMode, filters, headerComponents, prefix) => {
  let tableName = `${prefix}-data-table`;
  if (editMode) {
    tableName = `${prefix}-edit-table`;
  }
  let name = "";
  if (
      filters &&
      filters.length === 0 &&
      headerComponents &&
      headerComponents.length === 0
  ) {
    name = `${prefix}-data-table-no-buttons-filters`;
  }
  let common = `${prefix}-data-table-common`;
  if (props.buttonFixed) {
    common = "";
  }
  let wrap = "";
  if (props.nowrap || dataTableNowrap) {
    wrap = `${prefix}-data-table-nowrap`;
  }
  return `${tableName} ${name} ${common} ${wrap}`;
};

const serializeParam = (params, field) => {
  let str = '';
  if (typeof params === 'string') {
    str = params;
  } else if (Array.isArray(params) && field) {
    params.forEach((p) => {
      if (typeof p === 'string' || typeof p === 'number') {
        str = `${str};${field}=${p}`;
      }
    });
  } else {
    Object.keys(params).forEach((p) => {
      if (Array.isArray(params[p])) {
        str = `${str};${serializeParam(params[p], p)}`;
      } else {
        if (params[p] && params[p] !== 'undefined' || params[p] === null) {
          str = `${str};${p}=${params[p]}`;
        }
        str = `${str}`;
      }
    });
  }
  return str.replace(/^;/g, '');
};

const updateSorterParam = (params) => {
  const tempParams = {...params};
  Object.keys(params).forEach((param) => {
    if (!params[param].sortType) {
      delete tempParams[param];
    } else {
      tempParams[param] = tempParams[param].sortType;
    }
  });
  return encodeURIComponent(serializeParam(tempParams));
};

const addUUID = (dataSource) => {
  return dataSource.map((item) => {
    return {
      ...item,
      __key: item.__key || md5(JSON.stringify(item)),
    };
  });
};

const dictI18n = (dict, getComponentLangData) => {
  const code = getComponentLangData || {};
  return Object.keys(dict).reduce((a, b) => {
    const temA = {...a};
    // 根据字段名取码表
    temA[b] = (dict[b] || []).map(d => {
      return {
        ...d,
        name: getValue(code, d.nameI18nCode || '') || d.name,
      }
    });
    return temA;
  }, {})
};

const filtersI18n = (filters, colElements, getComponentLangData) => {
  return filters.map(f => {
    const field = colElements.filter(c => c.code === f.code)[0];
    return {
      ...f,
      name: getValue(getComponentLangData || {}, field && field.nameI18nCode || '') || f.name,
    }
  })
};

const getDefaultAlignStyle = () => {
  return 'left'
}

const getDefaultWidthStyle = (item) => {
  let width;
  switch (item.dataType) {
      // case 'Date':
      //   width  = '150px';
      //   break;
      // case 'Double':
      //   width =  '100px';
      //   break;
    default:
      width =  'auto';
      break;
  }

  return width;
}

const setTableCellWidth = (htmlStyle, column) => {
  if (htmlStyle.width) {
    const ret = htmlStyle.width
    return (typeof ret !== 'number' || (/^(100|[1-9]?\d(\.\d\d?)?)%$/.test(ret)))
        ? ret
        : Number((htmlStyle.width+'').replace(/[^0-9]/ig, ''))
  }
  return getDefaultWidthStyle(column)
}

const divideIntoGroups = (value) => {
  return value.map((item) => {
    if (item?.colSource?.group) {
      if (item?.colSource?.subGroup) {
        return {
          ...item,
          group: item.colSource.group.indexOf(':') !== -1 ? item.colSource.group.split(':')[1] : item.colSource.group,
          subGroup: item.colSource.subGroup.indexOf(':') !== -1 ? item.colSource.subGroup.split(':')[1] : item.colSource.subGroup
        }
      }
      return {
        ...item,
        group: item.colSource.group.indexOf(':') !== -1 ? item.colSource.group.split(':')[1] : item.colSource.group
      }
    }
    return item
  })
}

const transformColumns = (value, group) => {
  const finallyData = [];
  let itemObj = {};
  const exit = [];
  for (let i = 0; i < value.length; i++) {
    if (!value[i][group]) {
      finallyData.push(value[i]);
    } else if (!exit.includes(value[i][group])) {
      itemObj.title = value[i][group];
      itemObj.children = [].concat(value[i]);
      for (let j = i + 1; j < value.length; j++) {
        if (value[i][group] === value[j][group]) {
          itemObj.children.push(value[j]);
        }
      }
      exit.push(value[i][group]);
      finallyData.push(itemObj);
      itemObj = {};
    }
  }
  return finallyData;
};

//table 首列序号
const columnFilter = (filterTitle, filterTitleChecked, dataformId, titleFilterValue) => {
  titleFilterValue = Array.isArray(titleFilterValue) ? titleFilterValue : []
  return {
    className: 'ro-data-table-first-td',
    title: '#',
    dataIndex: '__i',
    key: '__i',
    sortCode: '0',
    width:50,
    fixed:'left',
    // filterDropdown: ({clearFilters, confirm}) => {
    //   return (
    //     <TreeFilterTitle
    //       confirm={confirm}
    //       clearFilters={clearFilters}
    //       filterTitleChecked={filterTitleChecked}
    //       filterTitle={filterTitle}
    //       dataformId={dataformId}
    //       titleFilterValue={titleFilterValue}
    //     />
    //   )
    // },
    render: (text, record, index, pageSize, pageIndex) => {
      return (
          <div
              key="__i"
              record={record}
              readOnly
              style={{ padding: '0 5px' }}
          >
            {(pageIndex * pageSize) + index + 1}
          </div>
      )
    }
  }
}

const _onNoValidateChange = (value, record, index, column) => {
  tableThis.noValidateChanges = [...new Set(tableThis.noValidateChanges.concat(column.code))];
  if (value !== record[column.code]) {
    props?.onChange?.({ ...record, ...value }, column.code);
  }
};

const getTableCellWidth = (width) => {
  const ret = width
  let result = (typeof ret === 'number' || (/^(100|[1-9]?\d(\.\d\d?)?)%$/.test(ret)))
      ? ret
      : Number(width.replace('px', ''))//Number(width.replace(/[^0-9]/ig, ''))
  return result
}

const callback = (entries, observer)=>{
  //列表数据为空的时候，不再重新计算列表的宽度
  if (state.dataSource?.length == 0) {
    return;
  }
  for(let entry of entries){
    let header = tableInstance.value&&tableInstance.value.getElementsByClassName('ant-table-thead')[0]
    if(header){
      let y = window.innerHeight -header.getBoundingClientRect().top-header.getBoundingClientRect().height-48 -10
      if(tableThis.isModalThis){
        y = y-100
      }
      if(props.minusY){
        y = y-props.minusY
      }
      nextTick(()=>{
        let body = tableInstance.value&&tableInstance.value.getElementsByClassName('ant-table-body')[0];
        body && (body.style.minHeight= y+'px')
      })
      state.scroll.y=y
    }

  }
}
const calcScroll = () => {
  if (tableThis.autoScrollThis) {
    try {
      if (!tableInstance.value) {
        return
      }
      if (state.dataSource.length == 0) {
        state.columns = state.columns.map(col => {
          if(col.width &&  col.width !== 'auto'){
            col.width=getTableCellWidth(col.width);
          }
          return col;
        })
        // state.scroll = false
        state.scroll={  x: 'max-content'}
        return
      }      
      initCellWidth();
      let header = tableInstance.value && tableInstance.value.getElementsByClassName('ant-table-thead')[0]
      //window可视高度-header-分页
      let y = window.innerHeight - header.getBoundingClientRect().top - header.getBoundingClientRect().height - 48
      if (tableThis.isModalThis) {
        y = y - 100
      }
      if (props.minusY) {
        y = y - props.minusY
      }
      state.scroll = {
        x: 'max-content',
        y: y + 'px'
      }
      nextTick(() => {
        //列表首次加载的时候，固定列表的高度。（解决高级搜索关闭后，恢复列表高度；首次不加载数据，查询后单元格有空白问题）
        if(state.isFirstLoad){
          let body = tableInstance.value && tableInstance.value.getElementsByClassName('ant-table-body')[0];
          body && (body.style.minHeight = y + 'px')
          state.isFirstLoad=false;
        }
      })
      if (!tableThis.isModalThis) {
        const targetNode = tableInstance.value.getElementsByClassName('ro-data-table-buttons-common')[0];
        //健壮性处理：页面初始时，存在未挂载到导致targetNode 为undefined的情况
        if(targetNode){
          tableThis.observer = new ResizeObserver(callback);
          tableThis.observer.observe(targetNode)
        }
        window.addEventListener('resize', resizeFunc)
      }

    } catch (e) {
      console.error('calcScroll error:',e)
      state.isFirstLoad=false;
    }
  }

  //优化：通过设置scroll固定表头时，处理表头列宽
  if(!tableThis.autoScrollThis && props.scroll?.y){
    initCellWidth();
  }
}
//设置列的初始宽度
const initCellWidth=()=>{
  state.columns = state.columns.map((column) => {
    //定制化单元格，不处理初始化的列宽。（解决定制化单元格通过api设置宽度但不生效的问题）
    if (state?.columnTemplateArr?.length && state.columnTemplateArr.findIndex(it=>it.code==column.dataIndex)>-1) {
      return column;          
    }

    let width = undefined;
    //针对非定制化单元格：当宽度为空时，需要初始化宽度的逻辑；宽度非空且非auto时，走getTableCellWidth[避免未设置宽度的列，列名长内容短而被遮挡]
    if (column.width && column.width !== 'auto') {
      width = getTableCellWidth(column.width)
    } else {
      let cell = Array.from(tableInstance.value.getElementsByClassName('ant-table-thead')[0].getElementsByClassName('ant-table-cell')).find(cell => cell.innerText === column.title)
      //健壮性处理，避免脚本报错
      if (cell && cell.offsetWidth === 0) {
        return column
      }
      //开启autoScroll，且resizable ，并且列未设置宽度时，列的初始宽度由title文本长度决定（原逻辑时0的时候，容易导致部分列名被遮挡）
      let widthByTitle=cell && cell.innerText ?cell.innerText.length*13 :0;
      if (tableThis.isModalThis) {
        width = (cell && cell.offsetWidth || widthByTitle) + 10;
      } else {
        if (state.columns.length <= 9) {
          width = (cell && cell.offsetWidth || widthByTitle);
        } else {
            // width = (cell && cell.offsetWidth || widthByTitle) + 10;
            //解决标题长、内容短，文本被遮挡的情况
            width = cell && cell.offsetWidth >= widthByTitle ? (cell.offsetWidth + 10) : (widthByTitle + 10);
        }
      }
    }
    let colElement = tableThis.colElements.find(i => i.code === column.key)
    if (colElement && colElement.elementUIHint.htmlStyle && JSON.parse(colElement.elementUIHint.htmlStyle).width) {
      const ret = JSON.parse(colElement.elementUIHint.htmlStyle).width
      width= getTableCellWidth(ret)
    }
    return {
      ...column,
      width: column.key == '__i' ? 50 : width
    }
  })
}

const _initStatus = (props, flag, colElementsState = true) => {
  tableThis.flag = true;
  colElementsState && (tableThis.colElements = []);
  tableThis.cols = null;
  tableThis.initData = [];
  tableThis.dataset = {
    dataFormId: props.dataFormId,
    params: props.params,
  };
  tableThis.noValidateChanges = [];
};

const _getMeta = async (dataFormId, params) => {
  state.loading = true;
  try {
    const promiseArr = [dataForm.getMeta(props.dataFormMeta, dataFormId, serializeParam(params || '1=1'),props.contextPath)];
    const res = await Promise.all(promiseArr);
    if(res[0].dictMapping){
      let dict = {}
      Object.keys(res[0].dictMapping).map(item=>{
        dict[item] = res[0].dict[res[0].dictMapping[item]]
      })
      state.dict = assistTool.dictI18n(dict || {}, getComponentLangData?.code);
    } else {
      state.dict = assistTool.dictI18n(res[0].dict || {}, getComponentLangData?.code);
    }
    const metaInfo = res[0]?.meta;
    tableThis.colElements = metaInfo?.elements || [];
    state.metaInfo = metaInfo;

    tableThis.colElements = res[0]?.meta?.elements || [];
    const filters = res[0]?.meta?.filters || [];
    useSortCode(filters);
    useSortCode(tableThis.colElements);
    let filterTitleKey = tableThis.colElements
        .filter((fit) => fit.elementUIHint.visible)
        .map((item) => item.code);
    let titleFilterValue = res[1];
    if (titleFilterValue) {
      filterTitleChecked(titleFilterValue, filterTitleKey);
      setTitleFilterValue(titleFilterValue);
    }
    tableThis.mockData = assistTool.filtersI18n(
        filters,
        tableThis.colElements,
        getComponentLangData?.dataform || {}
    );
    state.columns = columnsHandler(tableThis.colElements, filterTitleChecked, dataFormId, []);
    state.filters = assistTool.filtersI18n(
        filters,
        tableThis.colElements,
        getComponentLangData?.dataform || {}
    );
    // state.loading = false;
    state.sortfields = tableThis.colElements.filter(
        (fit) => fit.elementUIHint.visible && fit.sortable
    );
  } catch (e) {
    Modal.error({
      okText: getComponentLangData().confirmInter,
      title: getComponentLangData().failedToGetListTemplate,
      content: e?.message,
    });
    console.error('Error fetching meta information:', e);
  } finally {
    state.loading = false;
  }
};

const _handleTableChange = (pagination, filters, sorter, { currentDataSource }) => {
  props.onChange?.(pagination, filters, sorter, currentDataSource);
  const { dataFormId, params } = tableThis.dataset;
  let paramsExtend = params;
  if (props.filterItems) {
    let stringFilters = {};
    Object.keys(filters).map((item) => {
      Object.assign(stringFilters, { [item]: filters[item].join("-") });
    });
    paramsExtend = { ...params, ...stringFilters };
    let sameParam = {};
    Object.keys(params).map((item) => {
      Object.keys(stringFilters).map((item2) => {
        if (item === item2) {
          Object.assign(sameParam, { [item]: params[item] });
        }
      });
    });
    if (Object.keys(sameParam).length !== 0) {
      Object.keys(paramsExtend).map((item) => {
        Object.keys(sameParam).map((item2) => {
          if (item === item2 && paramsExtend[item] === "") {
            paramsExtend = { ...paramsExtend, ...sameParam };
          }
        });
      });
    }
    tableApi.setSelectedRows([]);
  }
  if(sorter){
    state.sorter = {[sorter.columnKey]: {sortType:sorter.order?sorter.order==="ascend"?"ASC":"DESC":''}};
  }
  props.onPageChanged && props.onPageChanged(pagination);
  if (props.isSave) {
    let flag;
    const selectedRows = dataSource.filter((item) => {
      if (
          state.selectedRowKeys.findIndex((item2) => item2 === item[props.majorKey]) !== -1
      ) {
        flag = true;
        return true;
      }
      return false;
    });
    if (state.selectedRowKeys.length > 0 && flag) {
      tableApi.saveData(selectedRows);
    }
  }
  if(props.savePage){
    nextTick(async()=>{
      await tableApi.saveWithoutValidate(state.dataSource);
      await _getDataList(
          dataFormId,
          paramsExtend,
          pagination.current - 1,
          pagination.pageSize,
          tableThis.advanceSearchParams
      );
    })
    return
  }
  _getDataList(
      dataFormId,
      paramsExtend,
      pagination.current - 1,
      pagination.pageSize,
      tableThis.advanceSearchParams
  );
};

const configHotKeys =async (e) => {
  // let pos = _this.$el.compareDocumentPosition(e.target);
  // if (pos === 20) {
  //   let hKey = cache.getCache("hotKeyId");
  //   hKey !== hotKeyId.value || hKey ? cache.setCache("hotKeyId", hotKeyId.value) : null;
  // } else {
  //   cache.deleteCache("hotKeyId");
  // }

  let evnConfig=await _this.$envConfig;
  if (evnConfig?.enableHotKeys) {
  let pos = _this.$el.compareDocumentPosition(e.target);
  if (pos === 20) {
    let hKey = cache.getCache("hotKeyId");
    hKey !== hotKeyId || hKey ? cache.setCache("hotKeyId", hotKeyId) : null;
  } else {
    cache.deleteCache("hotKeyId");
  }
  }
};

//打开开发控制台
const setHotKeys =async () => {
  // document.getElementById(tableThis.tableId)?.addEventListener("click", configHotKeys);
  // hotkeys("art+1,option+1", handleHotKeys);

  let evnConfig=await _this.$envConfig;
  if (evnConfig?.enableHotKeys) {
    hotkeys("art+1,option+1", handleHotKeys);
  }
};

const handleHotKeys = (event, handler) => {
  let hKey = cache.getCache("hotKeyId");
  if (hKey !== hotKeyId) return;
  // if (handler.scope !== hotKeyId) return
  if (handler.key === "art+1" || handler.key === "option+1") {
    localStorage.setItem('help',stringify(state.metaInfo))
    openConsole();
  }
  // if (handler.key === "f2") {
  //   tableApi.exportExcel(exportExcel, undefined, undefined, "SYNC");
  // }
  // if (handler.key === "f4") {
  //   tableApi.exportExcel(exportExcel, undefined, undefined, "ASYNC");
  // }
  cache.deleteCache("hotKeyId");
}


const openConsole = () => {
  _this.$openModal(
      <DevelopConsole dataFormId={props.dataFormId} params={props.params} />,
      {
        title: (
            <span>
          <Icon type="API" />
              {getComponentLangData().developmentConsole}
        </span>
        ),
        width: "61.8%",
      }
  );
};

const _adSearchRequest = (values) => {
  const { dataFormId, params } = tableThis.dataset;
  if(props.doSearch){
    props.doSearch(values,()=>{
      //新版本高级检索
      tableThis.searchType = "ad";
      if(Object.keys(values)){
        Object.keys(values).map(item=>{
          let {multiplier,dataType}= tableThis.colElements.find(i=>i.code===item)
          if(dataType==='Double'||dataType==='Integer'){
            let newValue = undefined
            if(Array.isArray(values[item]['value'])){
              newValue = values[item]['value'].map(i=>i!==undefined&&i!==null?parseFloat(i*multiplier):null)
            }else{
              newValue = parseFloat(values[item]['value']!==undefined&&values[item]['value']!==null?values[item]['value']*multiplier:null)
            }
            values[item]={...values[item],value:newValue}
          }
        })
      }
      tableApi.setSelectedRows([]);
      tableThis.advanceSearchParams = values;
      return _getDataList(dataFormId, params, 0, state.pageSize, values);
    })
  } else {
    //新版本高级检索
    tableThis.searchType = "ad";
    if(Object.keys(values)){
      Object.keys(values).map(item=>{
        let {multiplier,dataType}= tableThis.colElements.find(i=>i.code===item)
        if(dataType==='Double'||dataType==='Integer'){
          let newValue = undefined
          if(Array.isArray(values[item]['value'])){
            newValue = values[item]['value'].map(i=>i!==undefined&&i!==null?parseFloat(i*multiplier):null)
          }else{
            newValue = parseFloat(values[item]['value']!==undefined&&values[item]['value']!==null?values[item]['value']*multiplier:null)
          }
          values[item]={...values[item],value:newValue}
        }
      })
    }
    tableThis.advanceSearchParams = values;
    tableApi.setSelectedRows([]);
    return _getDataList(dataFormId, params, 0, state.pageSize, values);
  }
};

const _adSearchTermOnChange = (adSearchTerm) => {
  state.adSearchTerm = adSearchTerm;
};

const _quickSearchRequest = (value) => {
  const { dataFormId, params } = tableThis.dataset;
  tableThis.searchType = "quick";
  tableThis.quickParam = value;
  if(props.doSearch){
    props.doSearch(value,()=>{
      tableApi.setSelectedRows([]);
      _getDataList(dataFormId, params, 0, state.pageSize, null, value);
    })
  }else{
    tableApi.setSelectedRows([]);
    _getDataList(dataFormId, params, 0, state.pageSize, null, value);
  }
};

const _getAutoSearchDataList = (value, num = 10) => {
  if (value.length === 0) {
    state.overlayList = [];
    return;
  }
  if(props.distinctAutoSearch){
    num = 0
  }
  const { dataFormId, params } = tableThis.dataset;
  let overlayList = [];
  let filterList = [];
  dataForm.getDataList(props.dataFormDataList, dataFormId, serializeParam(params || '1=1') || '1=1',
    updateSorterParam(state.sorter) || '1=1', 0, 0, { __quick: value },props.contextPath).then(res => {
      let dataList = res.body && res.body.dataList;
      for (let i = 0; i < state.filters.length; i++) {
        if (state.filters[i]["quick"]) {
          filterList.push(state.filters[i]["code"]);
        }
      }
      if (filterList.length) {
        if (filterList.length === 1) {
          for (let j = 0; j < dataList.length; j++) {
            if(overlayList.indexOf(dataList[j][filterList[0]])==-1){
              dataList[j][filterList[0]] && overlayList.push(dataList[j][filterList[0]]);
            } 
          }
        } else {
          filterList.map((item) => {
            for (let j = 0; j < dataList.length; j++) {
              if(props.distinctAutoSearch){
                if (dataList[j][item]?.indexOf(value) !== -1&&overlayList.indexOf(dataList[j][item])==-1)
                dataList[j][item] && overlayList.push(dataList[j][item]);
              }else{
                if (dataList[j][item]&&dataList[j][item]?.indexOf(value) !== -1){
                dataList[j][item] && overlayList.push(dataList[j][item]);
                }
              }
            
            }
          });
        }
      }
      state.overlayList = overlayList;
    });
};

const _clearAdvanceAdSearchParams = () => {
  tableThis.advanceSearchParams = null;
};

const _pageChange = (page,size) => {
  state.pageIndex=page-1;
  state.requestData &&
  _getDataList(props.dataFormId, props.params,state.pageIndex, state.pageSize, tableThis.advanceSearchParams)
}
//table 列伸缩
const _handleColumnResize = (w,col) => {
  nextTick(()=>{
    let leftCols=state.columns.filter(it=>it.fixed=='left' && it.dataIndex!='__i').map(it=>it.dataIndex);
    let rightCols=state.columns.filter(it=>it.fixed=='right').map(it=>it.dataIndex);
    tableApi.setColumnWidth(col.key,w+'px');
    leftCols && leftCols.length>0 && tableApi.setColFixed(leftCols,'left');
    rightCols && rightCols.length>0 && tableApi.setColFixed(rightCols,'right');
  })
}
const _renderTable = (props, context) => {
  const className = props.class
      ? {
        class: props.class,
      }
      : {};
  return (
      <table {...className} style={props.style}>
        {context.slots.default()}
        {resolveInnerComponent(state.tableFooter)}
      </table>
  );
};

const _sortableGroupDecorator = (componentBackingInstance) => {
  if (componentBackingInstance) {
    tableThis.tableGroupRef = componentBackingInstance;
    const options = {
      animation: 150,
      draggable: ".ant-table-row",
      onUpdate: (evt) => {
        const moveArrayPosition = (array = [], moveIndex = 0, toIndex = 0) => {
          // 数组移动位置
          const data1 = array[moveIndex];
          const data2 = array[toIndex];
          if (data1 && data2) {
            const tempArray = [...array];
            // 先将移动的项删除
            tempArray.splice(moveIndex, 1);
            // 将移动的项放置
            tempArray.splice(toIndex, 0, data1);
            return tempArray;
          }
          return array;
        };
        const { newIndex, oldIndex } = evt;
        state.dataSource = moveArrayPosition(state.dataSource, oldIndex, newIndex);

        props.dragChange && props.dragChange(state.dataSource);
      },
    };
    Sortable.create(componentBackingInstance, options);
  }
};

const _getBodyWrapper = (body, context) => {
  return props.sortName ? (
      <tbody ref={_sortableGroupDecorator} class={`${body.class} rc-draggable-attribute`}>
      {context.slots.default()}
      </tbody>
  ) : (
      <tbody>{context.slots.default()}</tbody>
  );

};

const setColumnTotal = (selectedRows) => {
  //小计要计算的列
  let result = new Map(),
      enableSubTotal = [];
  for (let key of state.subTotal.keys()) {
    enableSubTotal.push(key);
  }
  selectedRows.forEach((item) => {
    for (let key in item) {
      if (enableSubTotal.includes(key)) {
        if (!result.get(key)) {
          result.set(key, item[key]);
        } else {
          result.set(key, result.get(key) + item[key]);
        }
      }
    }
  });
  if (!result.size) {
    enableSubTotal.forEach((item) => {
      if (state.subTotal.has(item)) {
        result.set(item, 0);
      }
    });
  }
  state.subTotal = result;
};

const _rowOnClick = (e, record) => {
  e?.stopPropagation();
  e?.stopImmediatePropagation();
  if(props.rowOnClick){
    props.rowOnClick(record)
    return;
  }
  // configHotKeys(e);
  //todo 可能有问题
  if (!record.__temp) {
    const tempRows = [...state.selectedRows];
    const tempKeys = [...state.selectedRowKeys];
    const __key = record[props.majorKey];
    if (props.selectionType === "multiple") {
      if (props.closeMultiSelectRowClick) return;
      if (props.dataTableType !== "group" || tableThis.changeSelection === "multiple") {
        if (props.getCheckboxProps&&props.getCheckboxProps(record)?.disabled) {
          // getCheckboxProps传参disabled为true时，点击行不能选中
          return;
        }
        if (!props.noRowchecked && props.isTreeSelectd) {
          // 关闭分组表格多选
          const recordKey = record.__key;
          const rowClickFlag = !state.selectedRowKeys.includes(recordKey);
          const dataMap = _getMultiSelectTreeDataMap(state.dataSource);
          if (rowClickFlag) {
            let tempSelectedRowKeys = tempKeys.concat(recordKey);
            let tempSelectedRows = tempRows.concat(record);
            const innerData = _multiSelectInnerData(true, dataMap, recordKey, {
              tempSelectedRowKeys,
              tempSelectedRows,
            });
            state.selectedRowKeys = innerData.tempSelectedRowKeys;
            let beforeSelectRows = JSON.parse(JSON.stringify(tempRows));
            state.selectedRows = innerData.tempSelectedRows;
            props.onSelectRow?.(
                innerData.tempSelectedRowKeys,
                innerData.tempSelectedRows,
                beforeSelectRows
            );
            if (state.subTotal.size) {
              setColumnTotal(innerData.tempSelectedRows);
            }
          } else {
            let tempSelectedRowKeys = tempKeys.filter((fit) => fit !== recordKey);
            let tempSelectedRows = tempRows.filter((fit) => fit.__key !== record.__key);
            let beforeSelectRows = JSON.parse(JSON.stringify(state.selectedRows));

            const innerData = _multiSelectInnerData(false, dataMap, recordKey, {
              tempSelectedRowKeys,
              tempSelectedRows,
              selectedRowKeys: state.selectedRowKeys,
              selectedRows: state.selectedRows,
            });
            state.selectedRowKeys = innerData.tempSelectedRowKeys;
            state.selectedRows = innerData.tempSelectedRows;
            props.onSelectRow?.(
                innerData.tempSelectedRowKeys,
                innerData.tempSelectedRows,
                beforeSelectRows
            );
            if (state.subTotal.size) {
              setColumnTotal(innerData.tempSelectedRows);
            }
          }
        } else {
          // 关闭分组表格多选
          if (tempKeys.includes(__key)) {
            const index = tempKeys.findIndex((value) => value === __key);
            tempKeys.splice(index, 1);
            tempRows.splice(index, 1);
          } else {
            tempKeys.push(__key);
            tempRows.push(record);
          }
          props.majorKey !== "__key" && _calcSelectedRowsStore(tempRows);
          tableApi.setSelectedRows(tempRows)
          props.onSelectRow?.(tempKeys, tempRows);
          if (state.subTotal.size) {
            setColumnTotal(tempRows);
          }
        }
      }
    } else {
      if (state.selectedRowKeys.includes(__key)) {
        state.selectedRowKeys = [];
        state.selectedRows = [];
        _calcSelectedRowsStore([], false, true);
        props.onSelectRow?.([], []);
        if (state.subTotal.size) {
          setColumnTotal([]);
        }
      } else {
        state.selectedRowKeys = [__key];
        state.selectedRows = [record];
        _calcSelectedRowsStore(record, false, true);
        props.onSelectRow?.([__key], [record],[]);
        if (state.subTotal.size) {
          setColumnTotal([record]);
        }
      }
    }
  }
};

const _rowRightClick = (e, record) => {
  props?.rightClick(e, record);
};

const _renderCheckboxCell = (cell, recordData) => {
  let flag = false;
  const realCell = cell.children[2];
  const cellProps = realCell.props;
  const elementUIHint = cellProps && cellProps.elementUIHint;
  const readonly =
      (elementUIHint && elementUIHint.readonly) || (cellProps && cellProps.readOnly);
  const record = cellProps && cellProps.record;
  const enableClick = !state.closeSelection && state.editMode && record && readonly;
  if (
      cell.className.includes("ant-table-selection-column") &&
      recordData &&
      recordData.__temp
  ) {
    // 判断该单元格是否是多选框
    flag = true;
  }
  return (
      <div {...cell} onClick={enableClick ? (e) => _rowOnClick(e, record) : null}>
        {cell.children}
      </div>
  );
};

const _renderCheckBox = (cell, record,diffItems) => {
  let diffClass = '';
  let cellStyle={};
  let dataIndex = cell.props.dataIndex;
  if(dataIndex&&diffItems.length>0&&diffItems.includes(dataIndex)){
    diffClass = 'ro-data-cell-diff'
  }
  if(Object.keys(state.cellStyle).length>0){
    Object.keys(state.cellStyle).map(key=>{
      if(record[props.majorKey] ===key&&state.cellStyle[key][dataIndex]){
        cellStyle=state.cellStyle[key][dataIndex]
      }
    })
  }
  const key = cell.key || "";
  if (
      !state.closeSelection &&props.selectionType === "multiple" &&
      props.dataTableType === "group" &&
      key === "selection-column" &&
      record &&
      record.__temp
  ) {
    // 如果是分组的多选并且是分组信息那条数据的多选框单元格才需要处理
    // 将行数据传递到多选框的单元格中
    return {
      ...cell,
      props: {
        ...cell.props,
        component: (c) => {
          return _renderCheckboxCell(c, record);
        },
      },
    };
  }
  if(diffClass||cellStyle){
    return h(cell,{class:diffClass,style:cellStyle});
  }
  return cell;
};

const _renderTableRow = (row, context) => {
  const children = Array.isArray(context.slots.default()[0].children)
      ? context.slots.default()[0].children
      : [];
  const record = children[0] && children[0].props.record;
  if (!record) {
    //列表为空
    return (
        <tr class={row.class} style={row.style}>
          {context.slots.default()}
        </tr>
    );
  }
  const index = children[0] && children[0].props.index;
  const selected = state.selectedRowKeys.includes(record && record[props.majorKey]);
  let className = selected
      ? `ant-table-row  ant-table-row-level-0 ${_prefix}-data-table-row-selected ${state.rowClass[record[props.majorKey]]}`
      : `ant-table-row  ant-table-row-level-0 ${state.rowClass[record[props.majorKey]]}`;
  if (props.selectionType === "multiple")
    className = `ant-table-row  ant-table-row-level-0 ${selected&&`${_prefix}-data-table-row-multiple-selected`} ${state.rowClass[record[props.majorKey]]}`;
  if (record) {
    let diffItems = [];
    if (props.showDiff && state.compareData && state.compareData[props.compareL ? 'right' : 'left']) {
      //如果是左边的列表，就拿右边的数据做对比，一定要主键
      let compareData = state.compareData[props.compareL ? 'right' : 'left'].find(item => item[props.majorKey] === record[props.majorKey])
      //如果存在
      if (compareData) {
        diffItems = compareObj(record, compareData)
      }
    }
    return (
        <tr
            {...row}
            style={{
              display: record.__hidden ? "none" : "",
              ...state.rowStyle[record[props.majorKey]],
            }}
            class={className}
            onDoubleClick={(e) => props.rowOnDoubleClick && props.rowOnDoubleClick(e, record)}
            onClick={state.closeSelection ? null : (e) => _rowOnClick(e, record)}
            onContextMenu={(e) => _rowRightClick(e, record)}
        >
          {state.rowsTemplate && state.rowsTemplate.has(record[props.majorKey])
              ? children.map((cell, i) => {
                const template = state.rowsTemplate.get(record[props.majorKey]);
                if (tableThis.cols !== null) {
                  if (
                      template &&
                      cell.key !== "__i" &&
                      cell.key !== "selection-column" &&
                      tableThis.cols.includes(cell.key)
                  ) {
                    const ele = cell.props.column.colSource.elementUIHint;
                    const Element = template(record[cell.key], record, index + 1);
                    return (
                        <td key={cell.key}>
                          <div>
                            <div
                                class={
                                  ele.required && !ele.reading
                                      ? `${_prefix}-data-table-td-required`
                                      : ""
                                }
                            >
                              <Element
                                  value={record[cell.key]}
                                  rowId={record[props.majorKey]}
                              />
                            </div>
                          </div>
                        </td>
                    );
                  }
                  return _renderCheckBox(cell, record,diffItems);
                } else {
                  if (template && cell.key !== "__i" && cell.key !== "selection-column") {
                    return (
                        <td key={cell.key}>
                          {template && template(record[cell.key], record, index + 1)}
                        </td>
                    );
                  }
                  return _renderCheckBox(cell, record,diffItems);
                }
              })
              : children.map((c) => _renderCheckBox(c, record,diffItems))}
        </tr>
    );
  }
};

const _renderTableHeaderRow = (row, context) => {
  let children = context.slots.default()[0].children;
    return (
        <tr class={row.class} style={row.style}>
          {children.map((child, index) => {
            const column = state.columns[index];
            if(column&&props.headerCell&&Object.keys(props.headerCell)&&props.headerCell[column.key]){
              return props.headerCell[column.key](row,context)
            }
            if (column) {
              column.align = column.colSource && column.colSource.elementUIHint.textAlign;
            }
            return (
                <Tooltip
                    title={
                      column &&
                      column.colSource &&
                      column.colSource.elementUIHint &&
                      column.colSource.elementUIHint.tips
                    }
                    key={(column && column.key) || index}
                >
                  {child}
                </Tooltip>
            );
          })}
        </tr>
    ); 
};
//watch 后置
const _executeColumnTemplate = () => {
  props.filterNorY.length &&
  props.filterNorY.forEach((item) =>
      tableApi.setColumnTemplate(item, (text, record) => {
        if (record[item] === "Y") {
          return <Icon type="Icon-Form-Select-Multiple-Nomal" />;
        }
        return <Icon type="Icon-Form-Add-Delete-Nomal" />;
      })
  );
  if (state?.columnTemplateArr?.length) {
    state.columnTemplateArr.forEach((item) => {
      tableApi.setColumnTemplate(item.code, item.cb);
      item.isRequired && tableApi.setRequiredColumnTemplate(item.code, item.cb);
    });
  }
};
const exceCompare = () => {
  const { getCompareData, setCompareData } = store;
  const { compareId, compareL, compareR } = props;
  if (compareId) {
    setCompareData(compareId, compareL ? 'left' : 'right', state.dataSource)
    let compareData = getCompareData(compareId);
    //两个对比表单均加载完成
    if (Object.keys(compareData).length === 2) {
      state.compareData = compareData
    }
  }
}
watch(()=>state.dataSource,(newDataSource,oldDataSource)=>{
  if(props.compareId){
    exceCompare()
  }
},{ deep: true });

watch(() => props, (nextProps, oldProps) => {
      const { params } = tableThis.dataset;
      const nextParams = nextProps.params && assistTool.serializeParam(nextProps.params);
      const thisParams = params && assistTool.serializeParam(params);
      if (
          nextProps.dataFormId !== oldProps.dataFormId &&
          oldProps.dataFormId &&
          nextProps.dataFormId
      ) {
        _initStatus(nextProps, true);
        _getMeta(nextProps.dataFormId, nextProps.params).then(() => {
          if(!tableThis.table) return;
          nextProps?.formReady(tableThis.table);
          tableThis.dataset.dataFormId = nextProps.dataFormId;
          state.requestData &&
          _getDataList(
              nextProps.dataFormId,
              nextProps.params,
              0,
              nextProps.pageSize
          ).then(() => (tableThis.dataset.params = nextProps.params));
        });
      } else if (
          nextParams !== thisParams ||
          (_checkInter(nextProps.pageSize) && nextProps.pageSize !== oldProps.pageSize)
      ) {
        _initStatus(nextProps, true, false);
        state.requestData &&
        _getDataList(nextProps.dataFormId, nextProps.params, 0, nextProps.pageSize)
            .then(() => (tableThis.dataset.params = nextProps.params));
      }
    },
    { deep: true }
);

//todo 放一起有问题
watch(() => props.editMode, (newEditMode, oldEditMode) => {
      if (newEditMode !== oldEditMode) {
        state.editMode = newEditMode;
      }
    }
);

watch(() => [
      props.editModeRows,
      props.editModeColumns,
      props.cellEdit,
      props.cellReadyOnly,
      props.readonlyModeRows,
      props.requestData
    ],
    ([editModeRows, editModeColumns, cellEdit, cellReadyOnly, readonlyModeRows,requestData]) => {
      state.editModeRows = editModeRows;
      state.editModeColumns = editModeColumns;
      state.cellEdit = cellEdit;
      state.cellReadyOnly = cellReadyOnly;
      state.readonlyModeRows = readonlyModeRows;
      state.requestData = requestData
    },
    { deep: true }
);


watch(() => state.loading, () => {
  props.getLoading && props.getLoading(state.loading)
});

watchEffect(() => {
  _executeColumnTemplate();
});

//生命周期置后
onMounted(async () => {
  const { dataFormId, params } = tableThis.dataset;
  _initStatus(props);

  if (!props.shouldGetMeta && state.requestData) {
    await _getDataList(dataFormId, params, state.pageIndex, state.pageSize, state.adSearchTerm)
    tableThis.table && props.formReady && props.formReady(tableThis.table);
    tableThis.table && props.didMount && props.didMount(tableThis.table);
    return
  }
  await _getMeta(dataFormId, params)
  setHotKeys();
  tableThis.table && props.formReady && props.formReady(tableThis.table);
  if (state.requestData) {
    await _getDataList(dataFormId, params, state.pageIndex, state.pageSize, state.adSearchTerm)
    state.loading = false
    props.didMount && props.didMount(tableThis.table);
  } else {
    state.loading = false
  }
  verticalScrollListener()

  nextTick(() => {
    if (props.buttonFixed) {
      eventBus.on("WidthChange", calcTableHeader);
    }
  });
})

onBeforeUnmount( async() => {
  document.getElementById(tableThis.tableId)?.removeEventListener("click", configHotKeys);
  let evnConfig=await _this.$envConfig;
  if (evnConfig?.enableHotKeys) {
    hotkeys.unbind('art+1,option+1', handleHotKeys)
  }
  window.removeEventListener('resize', resizeFunc)
  if(props.compareId){
    store.deleteCompareData(props.compareId);
  }
  eventBus.emit("comDataChange", { comId: tableThis.tableId, status: false });
  if(tableThis.observer){
    tableThis.observer.disconnect&&tableThis.observer.disconnect();
    tableThis.observer = null;
  }
  props.buttonFixed && eventBus.off("WidthChange", calcTableHeader);
  Object.keys(tableThis).map(key => {
    tableThis[key] = null
  })
  Object.keys(state).map(key => {
    state[key] = null
  })
  tableApi = null
  tableHeader.value=null;
  tableInstance.value=null;

});
/*
onUnmounted(() => {
  eventBus.emit("comDataChange", { comId: tableThis.tableId, status: false });
  if(tableThis.observer){
    tableThis.observer.disconnect&&tableThis.observer.disconnect();
    tableThis.observer = null;
  }
  props.buttonFixed && eventBus.off("WidthChange", calcTableHeader);
  Object.keys(tableThis).map(key => {
    tableThis[key] = null
  })
  Object.keys(state).map(key => {
    state[key] = null
  })
  tableApi = null
  tableHeader.value=null;
  tableInstance.value=null;
})
*/
defineExpose({
  refresh: tableApi.refresh,
});
</script>

<style lang="less">
@import url("./style/index.less");
.canDrag{
  th.ant-table-cell {
    cursor: move !important;
    -webkit-user-drag: element !important;

    &.ant-table-cell-fix-left, &.ant-table-cell-fix-right{
      cursor:default !important;  
      -webkit-user-drag:none !important;    
    }
  }
} 
</style>
