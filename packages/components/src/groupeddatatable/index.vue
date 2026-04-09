<template>
    <component :is='_render' />
</template>

<script setup lang="jsx">
import { getCurrentInstance, useAttrs } from 'vue';
const _this = getCurrentInstance().proxy
let groupedTableThis = {}
const { _prefix } = inject('GLOBAL_CONFIG', {})
const COMPONENT_NAME = 'RoGroupedDataTable'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
    //每页条数
    pageSize: {
        type: Number,
        default: 0
    },
    //DataTable实例，无数据
    formReady:{
        type:Function
    } ,
    //DataTable实例，有数据
    dataReady: {
        type:Function
    },
    //按列表中某一列来分组，即分组依据
    groupIdField:{
        type:String,
        default:'groupId'
    },
    //分组名称
    groupNameField:{
        type:String,
        default:'groupName'
    },
    //打开所有分组
    defaultOpenAllKeys: {
        type: Boolean,
        default: false
    },
    //打开分组
    defaultOpenKeys: {
        type: Array,
        default: () => []
    },
    refactorData:{
        type:Function
    },
    setExpandedRowKeys:{
        type:Function
    }
})

groupedTableThis.groupMap = new Map();
const groupIdField = props.groupIdField
const groupNameField = props.groupNameField
const defaultOpenAllKeys = props.defaultOpenAllKeys ?? true;
const attrs = useAttrs()
const state = reactive({
    openKeys: props.defaultOpenKeys || []
})
const _getData = () => {
    return groupedTableThis.voList.getData().filter(r => !r.__temp);
};
const _getSelectedRows = () => {
    return groupedTableThis.voList.getSelectedRows().filter(r => !r.__temp);
};
const _getAllSelectedRows = () => {
    return groupedTableThis.voList.getAllSelectedRows().filter(r => !r.__temp);
};
const formReady = (voList) => {
    groupedTableThis.voList = voList;
    groupedTableThis.table = {
        ...voList,
        getData: _getData,
        getSelectedRows: _getSelectedRows,
        getAllSelectedRows: _getAllSelectedRows,
    }
    props.formReady && props.formReady(groupedTableThis.table);
}
const dataReady = (voList) => {
    props.dataReady && props.dataReady(groupedTableThis.table);
}
const handleIconClick = (e, record) => {
    let openKeys = state.openKeys;
    let rows = groupedTableThis.rowCollapseMap.get(record.__key);
        props.setExpandedRowKeys&&props.setExpandedRowKeys(rows.map(item=>item.__key))

    if (openKeys.includes(record.__key)) {
        openKeys = openKeys.filter(item => item !== record.__key)
        e.currentTarget.children[0].style.transform = 'rotate(180deg)'
        groupedTableThis.voList.hiddenRows(rows)
    } else {
        openKeys.push(record.__key);
        e.currentTarget.children[0].style.transform = 'rotate(0)'
        groupedTableThis.voList.showRows(rows)
    }
    state.openKeys = openKeys
}
const _generateGroup = () => {
    let arr = [];
    let temp = [];
    for (let i of groupedTableThis.groupMap.keys()) {
        arr.push(i)
    }
    for (let i = 0; i < arr.length; i++) {
        if (i + 1 === arr.length) {
            temp.push(groupedTableThis.data.length - arr[i])
        }
        temp.push(arr[i + 1] - arr[i])
    }
    Array.from(groupedTableThis.groupMap).reduce((prev, cur, index) => {
        let [_k, _v] = cur;
        groupedTableThis.data.splice(prev + _k, 0, {
            __temp: true,
            __tempValue: _v + `(${temp[index]})`,
            __key: Math.uuid()
        })
        return ++prev;
    }, 0)
}
const _resetColumns = () => {
    const columns = groupedTableThis.voList.getColumns();
    groupedTableThis.sortIndexData = {};
    groupedTableThis.sortIndex = -1;
    groupedTableThis.voList.setColumns(columns.map(col => {
        return {
            ...col,
            render: (text, record, i) => {
                if (record.__temp) {
                    if (col.key === '__i') {
                        groupedTableThis.sortIndex++;
                        return {
                            children: <span onClick={e => handleIconClick(e, record)} class={`${_prefix}-group-data-table-name`}
                                style={{ float: 'left', marginLeft: 10 }}>
                                <Icon type={state.openKeys.includes(record.__key) || defaultOpenAllKeys ? 'Icon-Tree-Unfold' : 'Icon-Tree-Unfold2'} />
                                {record.__tempValue}
                            </span>,
                            props: {
                                colSpan: columns.length
                            }
                        }
                    }
                    return {
                        children: null,
                        props: {
                            colSpan: 0
                        }
                    }
                } else {
                    if (col.key === '__i') {
                        if (i - groupedTableThis.sortIndex < 0) {
                            groupedTableThis.sortIndex = 0;
                        }
                        if (!groupedTableThis.sortIndexData[i]) {
                            groupedTableThis.sortIndexData[i] = i - groupedTableThis.sortIndex
                        }
                        return groupedTableThis.sortIndexData[i]
                    }
                    return col.render(text, record, i)
                }
            },
        }
    }))
}
const _generateRowCollapseMap = () => {
    groupedTableThis.rowCollapseMap = new Map();
    let tempKey;
    let openKeys = [];
    groupedTableThis.data.forEach(item => {
        if (item.__temp) {
            tempKey = item.__key;
            groupedTableThis.rowCollapseMap.set(tempKey, []);
            if (defaultOpenAllKeys) {
                openKeys.push(tempKey)
            }
        } else {
            let arr = groupedTableThis.rowCollapseMap.get(tempKey);
            arr.push(item);
        }
    })
    openKeys.length && (state.openKeys = openKeys)
}
const _refactorData = (data) => {
    groupedTableThis.data = props.refactorData?props.refactorData([...data]):[...data];
    
    let tempField;
    let dict = groupedTableThis.voList.getColumnDict(groupIdField);
    data.forEach((dt, index) => {
        if (tempField !== dt[groupIdField]) {
            tempField = dt[groupIdField];
            let tempGroupName = dt[groupNameField] || '其他'
            let tempValue = dict ? dict.find(item => item.code === tempField)?.name || tempField : tempField;
            groupedTableThis.groupMap.set(index, tempGroupName)
        }
    })
    _generateGroup();
    _resetColumns();
    _generateRowCollapseMap();
    return groupedTableThis.data;
};
const _render = () => {
    return (
        <DataTable
            {...attrs}
            dataTableType='group'
            formReady={formReady}
            dataReady={dataReady}
            refactorData={_refactorData}
            showPagination={false}
            hiddenSerial={true}
            pageSize={props.pageSize}
        />
    )
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
