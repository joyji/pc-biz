<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import { DataTable, LoginModal } from '../components';
const COMPONENT_NAME = 'RoEditTable'
defineOptions({
  name: COMPONENT_NAME,
})
const props = defineProps({
    //是否开启编辑行
    editMode: {
        type: Boolean,
        default: false
    },
    //列表项唯一识别码
    majorKey: {
        type: String,
        default: '__key'
    },
    //表格实例，无数据
    formReady: {
        type: Function,
        default: () => {
            return () => {}
        }
    },
    //表格实例，有数据
    dataReady: {
        type: Function,
        default: () => {
            return () => {}
        }
    },
    //挂载完成事件
    didMount: {
        type: Function,
        default: () => {
            return () => {}
        }
    }
})
const state = reactive({
    editMode: props.editMode,
    editModeRows: [],
    editModeColumns: [],
    cellEdit: new Map(),
    cellReadyOnly: new Map(),
    readonlyModeRows: []
})

watch(() => props.editMode, (newEditMode, oldEditMode) => {
    if (newEditMode !== oldEditMode) {
        state.editMode = newEditMode
    }
})
const attrs = useAttrs()

const getRowsEditMode = () => state.editModeRows;
const setRowsEditMode = (rows, flag = true) => {
    if (rows.length < 0) {
        return
    }
    const key = props.majorKey;
    let valuesEdit = state.editModeRows.map(item => item[key])
    let retEdit = state.editModeRows
    rows.forEach(each => {
        if (!valuesEdit.includes(each[key]) && flag) {
            retEdit.push(each)
        }
        if (valuesEdit.includes(each[key]) && !flag) {
            retEdit = retEdit.filter(fit => fit[key] !== each[key])
        }
    })
    let dataSource = list.getData()
    state.editModeRows = retEdit;
    state.readonlyModeRows = dataSource.filter(fit => retEdit.findIndex(item => item[key] === fit[key]) === -1);
};
const setRowsReadOnly = (rows, id) => {
    const key = props.majorKey;
    let valuesRead = state.readonlyModeRows.map(item => item[key])
    let valuesEdit = state.editModeRows.map(item => item[key])
    let retRead = state.readonlyModeRows, retEdit = state.editModeRows
    rows.forEach(each => {
        if (!valuesRead.includes(each[key])) {
            retRead.push(each)
        }
        if (valuesEdit.includes(each[key])) {
            retEdit = retEdit.filter(fit => fit[key] !== each[key])
        }
    })
    state.readonlyModeRows = retRead;
    state.editModeRows = retEdit;

};
const setColumnsEditMode = (codes) => {
    codes = [].concat(codes)
    state.editModeColumns = codes.filter(item => !state.editModeColumns.includes(item))
};
const setColumnsReadOnly = (codes) => {
    codes = [].concat(codes)
    state.editModeColumns = state.editModeColumns.filter(item => !codes.includes(item))
}
const setEditMode = (editMode) => {
    state.editMode = editMode
}
const setCellEditKey = (row, col) => {
    // row:字符串，col：数组
    if (state.cellEdit.size > 0 && state.cellEdit.has(row)) {
        let itemMap = state.cellEdit.get(row);
        if (Array.isArray(col)) {
            state.cellEdit.set(row, [...new Set(itemMap.concat(col))]);
        } else {
            !(itemMap.includes(col)) && state.cellEdit.set(row, itemMap.concat(col))
        }
    } else {
        state.cellEdit.set(row, [].concat(col));
    }
    if (state.cellReadyOnly.size > 0 && state.cellReadyOnly.has(row)) {
        let itemMap1 = state.cellReadyOnly.get(row);
        if (Array.isArray(col)) {
            state.cellReadyOnly.set(row, itemMap1.filter(fit => !col.includes(fit)));
        } else {
            (itemMap1.includes(col)) && state.cellReadyOnly.set(row, itemMap1.filter(fit => fit !== col))
        }
    }
    return { cellEdit: state.cellEdit, cellReadyOnly: state.cellReadyOnly };
};
const setCellEdit = (row, col) => {
    let result = {};
    row = [].concat(row)
    row.forEach((rowItem, index, arrs) => {
        let temp = setCellEditKey(rowItem, col);
        if (arrs.length === index + 1)  result = temp
    });
    state.cellEdit = result['cellEdit'];
    state.cellReadyOnly = result['cellReadyOnly'];

};
const setCellReadOnlyKey = (row, col) => {
    if (state.cellReadyOnly.size > 0 && state.cellReadyOnly.has(row)) {
        let itemMap = state.cellReadyOnly.get(row);
        if (Array.isArray(col)) {
            state.cellReadyOnly.set(row, [...new Set(itemMap.concat(col))]);
        } else {
            !(itemMap.includes(col)) && state.cellReadyOnly.set(row, itemMap.concat(col))
        }
    } else {
        state.cellReadyOnly.set(row, [].concat(col));
    }
    if (state.cellEdit.size > 0 && state.cellEdit.has(row)) {
        let itemMap1 = state.cellEdit.get(row);
        if (Array.isArray(col)) {
            state.cellEdit.set(row, itemMap1.filter(fit => !col.includes(fit)));
        } else {
            (itemMap1.includes(col)) && state.cellEdit.set(row, itemMap1.filter(fit => fit !== col))
        }
    }
    return { cellEdit: state.cellEdit, cellReadyOnly: state.cellReadyOnly };
};
const setCellReadOnly = (row, col) => {
    let result = {};
    row = [].concat(row)
    row.forEach((rowItem, index, arrs) => {
        let temp = setCellReadOnlyKey(rowItem, col);
        if (arrs.length === index + 1)  result = temp  
    });
    state.cellEdit = result['cellEdit'];
    state.cellReadyOnly = result['cellReadyOnly'];
};

let list = {
    getRowsEditMode,
    setRowsEditMode,
    setRowsReadOnly,
    setColumnsEditMode,
    setColumnsReadOnly,
    setEditMode,
    setCellEdit,
    setCellReadOnly
}

const eformReady = (volist) => {
    list = {
        ...volist,
        ...list
    }
    props.formReady?.(list)
}
const edataReady = (volist) => {
    props.dataReady?.(list)
}
const edidMount = (volist) => {
    props.didMount?.(list)
}

const render = () => { 
    return (
        <DataTable 
            {...attrs}
            {...props}
            editMode={state.editMode}
            editModeRows={state.editModeRows}
            editModeColumns={state.editModeColumns}
            cellEdit={state.cellEdit}
            cellReadyOnly={state.cellReadyOnly}
            readonlyModeRows={state.readonlyModeRows}
            formReady={eformReady}
            dataReady={edataReady}
            didMount={edidMount}
        />
    )
}
</script>