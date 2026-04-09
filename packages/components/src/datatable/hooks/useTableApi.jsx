import {h, inject, ref} from 'vue';
import {AssistTooltip, Button, Currency, EmebedButton, Message, Modal, Notify} from '../..'
import * as assistTool from '../assistTool'
import * as dataForm from '../../../utils/dataform'
import {getComponentLangData} from '../../../utils/lang'
import {getDataformPermissions} from '../../../utils/permissions'
// import EditableCell from '../editableCell.vue'
// import SimpleCell from '../SimpleCell.vue'
import {calcMerge, loadExport} from '../tool'
import {cache, eventBus, I18N, objectFuncs} from '@amix/tools';

const { shallowEqual, structNewData, comparisonEditTable } = objectFuncs

function useTableApi(props, state, _this, tableThis, { refresh, columnsHandler, _calcSelectedRowsStore }) {
    const { _prefix, buttonPermissionType } = inject('GLOBAL_CONFIG', {})
    // const printCompose = inject('printCompose', {})
    const titleFilterValue = ref([])
    const setTitleFilterValue = (value) => {
        titleFilterValue.value = value
    }
    const _updateColumnsHandler = (field, callback, isRequiredStatus = false) => {
        //将定制列组件 存入数组在 以便在filterTitle使用,防止定制列失效
        let operationIndex = state.columnTemplateArr.findIndex((operationFunction) => {
            return operationFunction.code === field;
        });
        const operationFunction = {
            code: field,
            cb: callback,
            isRequired: isRequiredStatus
        };
        if (operationIndex > -1) {
            state.columnTemplateArr[operationIndex] = operationFunction;
        } else {
            state.columnTemplateArr.push(operationFunction);
        }
        state.columns.forEach(ele => {
            if (ele.key === field && callback) {
                const eleInitFuc = ele.render;
                ele.render = (text, record, index) => {
                    if (!record.__temp) {
                        if (isRequiredStatus) {
                            const help = state.validateResult[index]?.records?.[field]
                            return (
                                <>
                                    <div class={`${_prefix}-data-table-td-required`}>
                                        {
                                            callback(
                                                assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                                record, index, ele
                                            ) || eleInitFuc(
                                                assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                                record, index, ele
                                            )
                                        }
                                    </div>
                                    <div class={`${_prefix}-data-table-td-help`}>
                                        {[...new Set((help || []).map(h => h.message))].map((mes) => {
                                            return (<span key={mes}>{mes}</span>);
                                        })}
                                    </div>
                                </>
                            )
                        }
                        if(props.autoScroll){
                            if(props.hiddenTooltipColumns&&props.hiddenTooltipColumns.includes(ele.key)){
                                return (
                                        callback(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                ) || eleInitFuc(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                )
                                )
                            }
                            if (props.showToolTip) {
                                let style=ele.colSource?.elementUIHint?.htmlStyle?JSON.parse(ele.colSource.elementUIHint.htmlStyle):{};
                                return (
                                    <AssistTooltip title={text} filterA={true} style={style}>
                                {{
                                    default: () =>
                                        callback(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                ) || eleInitFuc(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                )
                                
                                }}
                                    </AssistTooltip>
                                )
                            }
                            else {
                                return callback(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                ) || eleInitFuc(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                )
                            }
                        }else{
                            return(
                                callback(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                ) || eleInitFuc(
                                    assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                                    record, index, ele
                                )
                                )
                        }
                        
                        
                    }
                    return eleInitFuc(
                        assistTool.getDictName(state.dict, ele.key, text, ele.colSource && ele.colSource.elementUIHint.editStyle),
                        record, index, ele
                    )
                }
                return ele;
            }
        });
    }
    const _updateSelectedRowsStore = (row, key, value) => {
        if (tableThis.selectedRowsStore.has(row[props.majorKey])) {
            const _record = tableThis.selectedRowsStore.get(row[props.majorKey]);
            tableThis.selectedRowsStore.set(row[props.majorKey], { ..._record, [key]: value });
        }
    };

    const isTableUpdate = (record) => {
        tableThis.curData = structNewData(tableThis.curData || [], record, props.majorKey);
        return comparisonEditTable(tableThis.initData, tableThis.curData, props.majorKey);
    };

    /**
     * 指定验证列表的第几行的指定列
     * @param {*} value 单元格的值
     * @param {*} record 当前行数据
     * @param {*} index 第几行，下标从0开始
     * @param {*} column 需要校验的列对象
     * 获取column 对象的参考写法：const currentColumn = insThis.voList.getColumns().find(item => item.key === 'dropsNumber').colSource;
     */
    const validateColumn = (value, record, index, column) => {
        _validateClient({ [column.code]: value }, record, state.dataSource).then(res => {
            if (res?.[0]?.[column.code].length > 0) {
                state.validateResult[index] = {
                    passed: false,
                    records: {
                        ...state.validateResult[index].records,
                        [column.code]: res[0][column.code]
                    }
                }
            } else {
                let tempRecords = JSON.parse(JSON.stringify(state.validateResult[index])).records
                delete tempRecords[column.code]
                state.validateResult[index] = {
                    passed: true,
                    records: tempRecords
                }
            }
        })
        eventBus.emit('comDataChange', {
            comId: tableThis.tableId,
            status: isTableUpdate({ ...record, [column.code]: value })
        })
    }

    const _updateRowsHandler = (value, record, index, column) => {
        // onchange 校验
        // 1.比较value
        if (value !== record[column.code]) {
            if (state.selectedRows.length > 0) {
                const newSelectedRows = state.selectedRows.map(sel => {
                    if (sel[props.majorKey] === record[props.majorKey]) {
                        return {
                            ...sel,
                            [column.code]: value,
                        }
                    }
                    return sel;
                });
                _updateSelectedRowsStore(record, column.code, value);
                state.selectedRows = newSelectedRows;
            }
            if (value !== record[column.code]) {
                record[column.code] = value;
            }
            if (!tableThis.noValidateChanges.includes(column.code)) {
                props?.onChange?.({ ...record, [column.code]: value }, column.code);
            }
            // 开始校验
          	validateColumn(value, record,index, column);
        }
    };
    const updateColumns = (eles) => {
        tableThis.colElements = eles;
        state.columns = columnsHandler(
          eles,
          filterTitleChecked,
          props.dataFormId,
          titleFilterValue.value,
          props.hiddenSerial ? 'N' : 'Y'
        )
    }
    const filterTitleChecked = (checkedKeys, filterTitleKeys) => {
        const eles = tableThis.colElements.map(item => {
            if (checkedKeys.contains(item.code)) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        visibleData: true,
                    }
                }
            } else if (filterTitleKeys.contains(item.code)) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        visibleData: false,
                    }
                }
            }
            return item;
        });
        updateColumns(eles)
    };
    /*
    const _onNoValidateChange = (value, record, index, column) => {
        tableThis.noValidateChanges = [...new Set(tableThis.noValidateChanges.concat(column.code))];
        if (value !== record[column.code]) {
          props?.onChange?.({ ...record, ...value }, column.code);
        }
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
        //const value = editMode ? text : assistTool.getDictName(dict, column.code, text, comp);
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
                editable={editMode && !printCompose.isPrint}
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
    };*/
    const _save = (dataFormId, tempData, resolve, reject, type) => {
        const tableData = props.sortName ? tempData.map((r, index) => ({ ...r, [props.sortName]: index })) : tempData;
        return dataForm.saveDataList(props.dataFormDataListSave, dataFormId, tableData, type,props.contextPath)
            .then((res) => {
                state.loading = false
                resolve(res);
                eventBus.emit('comDataChange', {comId: tableThis.tableId, status: false})
            }).catch(e => {
                Modal.error({
                    okText: getComponentLangData().confirmInter,
                    title: getComponentLangData().saveFailed,
                    content: e.message
                });
                state.loading = false;
                reject(e);
            })
    };
    const _validateClient = (data, record, tempData) => {
        const elements = tableThis.colElements;
        const message = getComponentLangData?.message?.[props.dataFormId.split('-')[1]] || {};
        return Promise.all(Object.keys(data)
            .filter(d => elements.map(e => e.code)
                .includes(d)).map(d => {
                    return new Promise((res) => {
                        // 根据字段名获取字段的校验数据
                        const field = elements
                            .filter(ele => ele.code === d)
                            .filter(ele => ele.elementUIHint.visible)[0];
                        // 初始化字段的校验信息
                        let errors = [];
                        if (!field) {
                            res({ [d]: errors })
                        } else {
                            // 1.检查必须
                            if (field.elementUIHint.required && (!data[d] && parseInt(data[d]) !== 0)) {
                                const fieldRequired = I18N.lang === 'zhCN' ? '是必输字段' : ' is required'
                                errors.push({ validateType: 'Required', message: `${field.name}${fieldRequired}`, passed: false });
                                res({ [d]: errors })
                            }
                            // 2.正则和方法校验
                            const validates = (field.validatorList || []).filter(va => va.runAt !== 'Server')
                                .sort((a, b) => a.code - b.code);
                            if (validates.length > 0) {
                                Promise.all(validates.map(v => {
                                    return new Promise((resolve) => {
                                        if (v.mode === 'RegExp') {
                                            const reg = new RegExp(v.expr);
                                            if (!reg.test(data[d])) {
                                                errors.push({ message: message[v.defaultMessageI18nCode] || v.defaultMessage, passed: false });
                                            }
                                            resolve();
                                        } else if (v.mode === 'JSFunction') {
                                            if (tableThis.validates[v.expr]) {
                                                tableThis.validates[v.expr](data[d], record, tempData).then(res => {
                                                    if (res.passed === false) {
                                                        errors.push({ message: res.message || message[v.defaultMessageI18nCode] || v.defaultMessage, ...res });
                                                        resolve();
                                                    }
                                                });
                                            }
                                            resolve();
                                        }
                                    })
                                })).then(() => {
                                    res({ [d]: errors });
                                })
                            } else {
                                res({ [d]: errors });
                            }
                        }
                    })
                }))
    };
    const _validate = (dataFormId, tempData, cb) => {
        // 校验方法
        // 1.前端校验
        Promise.all(tempData.map(data => {
            return _validateClient(data, data, tempData)
        })).then((errors) => {
            // 过滤多余的数据，构造数据
            const tempErrors = errors.map(error => {
                return error.reduce((a, b) => {
                    const name = Object.keys(b)[0];
                    a[name] = b[name];
                    return a;
                }, {});
            }).map(err => {
                const tempError = {};
                Object.keys(err).forEach((n) => {
                    if (err[n].length > 0) {
                        tempError[n] = err[n];
                    }
                });
                return {
                    passed: Object.keys(tempError).length === 0,
                    records: tempError,
                }
            });
            // 校验结果合并
            // 2.后端校验
            dataForm.validateDataList(props.dataFormDataListValidate, dataFormId, tempData,props.contextPath).then(res => {
                const validateResult = res.map((err, index) => {
                    if (tempErrors[index] && tempErrors[index].passed === false) {
                        // 合并校验信息
                        const tempRecords = { ...err.records };
                        Object.keys(tempErrors[index].records).forEach(record => {
                            if (!tempRecords[record]) {
                                // 如果后端校验没有，则需要增加上去
                                tempRecords[record] = tempErrors[index].records[record];
                            } else {
                                // 如果后端校验已经存在，则以后端为主
                                const tempRecord = [...tempRecords[record]];
                                // 检查后端的必输项是否已经校验
                                const requireChecked = tempRecord.some(err => err.validateType === 'Required');
                                tempErrors[index].records[record]
                                    .filter(err => !(requireChecked && err.validateType === 'Required'))
                                    .forEach(err => {
                                        if (!tempRecord.map(re => re.message).includes(err.message)) {
                                            tempRecord.push(err);
                                        }
                                    });
                                tempRecords[record] = tempRecord;
                            }
                        });
                        return {
                            ...err,
                            passed: !Object.keys(tempRecords)
                                .some((r) => tempRecords[r].some(c => c.passed === false)),
                            records: tempRecords
                        }
                    }
                    return err;
                });
                state.validateResult = state.dataSource.map((item) => {
                    for (let i = 0; i < tempData.length; i++) {
                        if (shallowEqual(item, tempData[i])) {
                            return validateResult[i]
                        }
                    }
                    return {
                        success: 0,
                        warn: 0,
                        fail: 0,
                        records: {},
                        passed: true
                    }
                });
                cb && cb(state.validateResult.some(v => v.passed !== true) && getComponentLangData().dontCheckBy);
            }).catch(err => {
                cb && cb(err);
            });
        });
    };
    const exportConfirm = (size, filename, flag, dataList, exportType, multiSheetData, customExportStrategy, exportPageSize) => {
        _this.$openLoading()
        const { dataFormId, params } = tableThis.dataset;
        let tempParams = {};
        let exportApi = props.dataExcel // 同步导出
        if (tableThis.searchType === 'quick') {
            tempParams = {
                __quick: tableThis.quickParam,
            };
        } else {
            let tempAdSearchTerm = {};
            Object.keys(tableThis.advanceSearchParams || []).forEach((key)=>{
                if(tableThis.advanceSearchParams[key] instanceof Array){
                    tempAdSearchTerm[key] = tableThis.advanceSearchParams[key];
                }else{
                    tempAdSearchTerm[key] = JSON.stringify(tableThis.advanceSearchParams[key])
                }
            });
            tempParams = {
                ...tempAdSearchTerm,
            };
        }
        if (filename) {
            tempParams = {
                ...tempParams,
                filename,
            };
        }
        if (dataList) {
            dataList = JSON.stringify(dataList);
            tempParams = {
                ...tempParams,
                dataList,
            }
        }

        if(customExportStrategy){
            tempParams.customExportStrategy = customExportStrategy;
        }

        tempParams.type = 'EASY';
        if (exportType === 'AUTO') { // 自适应导出
            tempParams.exportTime = 30000;//毫秒
            exportApi = props.autoDataExcel
        } else if (exportType === 'ASYNC') { // 异步导出
            dataForm.asyncExportExcel(props.asyncDataExcel, dataFormId, assistTool.serializeParam(params || '1=1') || '1=1',
                assistTool.updateSorterParam(state.sorter) || '1=1', flag ? 0 : state.pageIndex, size, tempParams,props.contextPath, exportPageSize).then(res => {
                _this.$closeLoading()
                _this.$Message.info('系统已收到导出请求，请稍后前往右上角“导出中心”下载导出的文件。');
            }).catch(e=>{
                _this.$Message.error(e?.message)
                _this.$closeLoading()
            });
            _this.$closeLoading()
            return;
            // exportApi = props.asyncDataExcel
            // _this.$closeLoading()
            
        } else {
            exportApi = props.dataExcel
        }

        if (multiSheetData) {//导出多sheet页
            tempParams.multiSheetData = multiSheetData;
            tempParams.exportType = exportType;
            return dataForm.multiSheetExportExcel(props.multiSheetDataExcel, dataFormId, assistTool.serializeParam(params || '1=1') || '1=1',
                assistTool.updateSorterParam(state.sorter) || '1=1', flag ? 0 : state.pageIndex, 0, tempParams,props.contextPath).then(res => {
                        _this.$closeLoading()
                }).catch(e=>{
                    _this.$Message.error(e?.message)
                    _this.$closeLoading()

                });
        } else {
            return props.rangeSearchOption ?
                dataForm.queryExcelDataList(dataFormId, assistTool.serializeParam(params || '1=1') || '1=1',
                    assistTool.updateSorterParam(state.sorter) || '1=1', flag ? 0 : state.pageIndex, size, tempParams,props.contextPath)
                :
                dataForm.exportExcel(exportApi, dataFormId, assistTool.serializeParam(params || '1=1') || '1=1',
                    assistTool.updateSorterParam(state.sorter) || '1=1', flag ? 0 : state.pageIndex, size, tempParams,props.contextPath).then(res => {
                        _this.$closeLoading()
                    }).catch(e=>{
                        _this.$Message.error(e?.message)
                        _this.$closeLoading()
                    });
        }
    };
    //mergeFrom:合并列依据
    const mergeColumns = (render, key,mergeFrom) => {
        return (value, row, index) => {
            const tempData = calcMerge([...state.dataSource], mergeFrom||key);
            const result = (render && render( value, row, index )) || value;
            const rowSpan = tempData[index].rowSpan;
            return {
                children: (result && result.children) || result,
                props: {
                    rowSpan,
                }, 
            };
        };
    };
    const mergerFunc = (render, key) => {
        return (cols, value, row, index) => {
            const tempData = calcMegeFunc([...state.dataSource], key, cols);
            const result = (render && render(value, row, index)) || value;
            const rowSpan = tempData[index].rowSpan;
            return {
                children: (result && result.children) || result,
                props: {
                    rowSpan,
                },
            }
        };
    };
    const calcMergeData = (d, data, key, col) => {
        let count = 0, proprty = col && col || key;
        for (let i = 0; i < data.length; i++) {
            if (data[i][proprty] === d[proprty]) {
                // 计算重复数据的条数
                count += 1;
                if (i === data.length - 1) {
                    // 如果是最后一条则需要返回数据
                    return {
                        rowSpan: count,
                    };
                }
            } else {
                return {
                    rowSpan: count,
                };
            }
        }
    };
    const calcMegeFunc = (data, key, col) => {
        let count = 0;
        return data.map((d, index) => {
            if (index + 1 > count) {
                const result = calcMergeData(d, [...data].splice(index, [...data].length - index), key, col);
                count = index + result.rowSpan;
                return result
            }
            return { rowSpan: 0 };
        });
    };
    // 新增按钮点击事件
    const addButtonClickEvt = (e,setArg,item) => {
        if(item?.selectBind) {
            if (typeof item.selectBind === 'function') {
                let result = item.selectBind(state.selectedRows, state.dataSource);
                if (result instanceof Promise) {
                  result.then((res) => {
                    if(res){
                        item.selectBindTip &&  _this.$Message.warn(item.selectBindTip);
                        e.stopImmediatePropagation() 
                    }else{
                        item.onClick && item.onClick(e,setArg);
                    }
                  });
                } else {
                    if (result) {
                        item.selectBindTip  && _this.$Message.warn(item.selectBindTip);
                        e.stopImmediatePropagation()
                    }else{
                        item.onClick && item.onClick(e,setArg);
                    }
                }
              } else {
                const allselectedRows = getAllSelectedRows();
                if(!state.closeSelection&&(allselectedRows.length !== 0||state.selectedRows.length !== 0)){
                    item.onClick && item.onClick(e,setArg);
                }else {
                    let message = '请至少选择一条！';
                    if(item.selectBindTip){
                        message = item.selectBindTip
                    }else if(props.selectionType==='single'){
                        message = '请选择一条数据！'
                    }
                    _this.$Message.warn(message);
                  e.stopImmediatePropagation()
                }
              }
        }else{
            item.onClick && item.onClick(e,setArg);
        }
    }
    // api 方法
    const addButton = (button) => {
        const buttons = [].concat(button)
        state.headerComponents = state.headerComponents.concat(buttons)
        state.headerComponents = state.headerComponents.map((item, i) => {
            if(item?.__v_isVNode) {
                item.key = `${props.dataFormId}-Button${i}`
                return item
            }
            const btnProps = {
                ...item,
                title: item.title,
                key: `${props.dataFormId}-Button${i}`,
                style: { ...item.style },
                icon: '',
                onClick: (e,setArg)=>{
                    if(item.needReady){
                        if(state.loading){
                            _this.$Message.warn('数据加载中');
                        }else{
                            addButtonClickEvt(e,setArg,item)
                        }
                    }
                    else{
                        addButtonClickEvt(e,setArg,item)
                    }},
                type: item.type,
                danger: item.danger,
                disabled: item.disabled,
                dataformOpeType: item.dataformOpeType,
                permissionCode:item.permissionCode,
                url: item.url,
                dataformId: props.dataFormId,
                group: item.group
            }
            return (
                item.name ?
                    <Button {...btnProps}>{item.name}</Button> :
                    <Button {...btnProps} />
            );
        });
    };
    const updateBtn = (btn) => {   
        btn = [].concat(btn)
        btn.forEach((btnObj, i) => {
            state.headerComponents = state.headerComponents.map((item, index) => {
                if (index === btnObj.index) {
                    const btnProps = {
                        ...item,
                        title: btnObj.title,
                        key: `${props.dataFormId}-Button${index}-${Math.uuid()}`,
                        style: { ...btnObj.style },
                        icon: btnObj.icon,
                        onClick: btnObj.onClick,
                        type: btnObj.type,
                        danger: btnObj.danger,
                        selectbind: btnObj.selectBind,
                        disabled: btnObj.disabled,
                        dataformOpeType: btnObj.dataformOpeType,
                        url: btnObj.url,
                        dataformId: props.dataFormId,
                        group: btnObj.group
                    }
                    return (
                        btnObj.name ?
                        <Button {...btnProps}>{btnObj.name}</Button> :
                        <Button {...btnProps} />
                    );
                }
                return item;
            })
        })
    };
    const getHeaderTemplate = () =>{
        return state.headerComponents;
    }
    const setHeaderTemplate = (headerComponents) => {
        state.headerComponents = headerComponents
    }
    
    const setEmbedButton = (cols, callback, rows) => {
        tableThis.cols = cols;
        if (!state.dataSource.length) return rows;
        const rowsTemplate = new Map();
        if (!rows) {
            state.dataSource.forEach(item => {
                const keys = Object.keys(item);
                cols.forEach(col => {
                    if (keys.includes(col)) {
                        rowsTemplate.set(item[props.majorKey], callback);
                    }
                });
            });
        } else {
            rows.map(item => {
                if (!isNaN(item)) {
                    rowsTemplate.set(state.dataSource[item][props.majorKey], callback);
                    return state.dataSource[item][props.majorKey];
                } else if (typeof item === 'object') {
                    const compareKey = Object.keys(item)[0];
                    const accordItem = state.dataSource.filter(rowItem =>
                        rowItem[compareKey] === item[compareKey] || rowItem[props.majorKey] === item[props.majorKey])[0];
                    accordItem && rowsTemplate.set(accordItem[props.majorKey], callback);
                    return accordItem && accordItem[props.majorKey];
                }
                return item;
            });
        }
        state.rowsTemplate = rowsTemplate;
    };
    const getBtnGroup = () => {
        return state.headerComponents
    }
    const setBtnGroupAlign = (align = 'left') => {
        state.btnAlign = align
    }
    const setColumnTemplate = (field, callback) => _updateColumnsHandler(field, callback);
    const setRequiredColumnTemplate = (field, callback) => _updateColumnsHandler(field, callback, true);
    const setRowTemplate = (rows, callback) => {
        if (!Array.isArray(rows) || state.dataSource.length === 0) return rows;
        let keyArr = rows || [];
        const rowsTemplate = new Map();
        keyArr.map(item => {
            if (!isNaN(item)) {
                rowsTemplate.set(state.dataSource[item][props.majorKey], callback);
                return state.dataSource[item][props.majorKey];
            } else if (typeof item === 'object') {
                const compareKey = Object.keys(item)[0];
                const accordItem = state.dataSource.filter(rowItem =>
                    rowItem[compareKey] === item[compareKey] || rowItem[props.majorKey] === item[props.majorKey])[0];
                accordItem && rowsTemplate.set(accordItem[props.majorKey], callback);
                return accordItem && accordItem[props.majorKey];
            }
            return item;
        });
        state.rowsTemplate = rowsTemplate;
    };
    const addTemplate = (template) => {
        if (Array.isArray(template)) {
            template.forEach(tp => {
                let Comp = typeof tp === 'function' ? tp() : tp;
                state.headerComponents = state.headerComponents.concat(<Comp isTemplate={true}/>)
            })
        } else {
            let Comp = typeof template === 'function' ? template() : template;
            state.headerComponents = state.headerComponents.concat(<Comp isTemplate={true}/>)
        }
    };
    const updateTemplate = (template) => {
        if (typeof template === 'object') {
            if (Array.isArray(template)) {
                state.headerComponents = state.headerComponents.map(item => {
                    template.forEach(tp => {
                        if (item?.props?.name && item.props.name === tp?.props?.preName) {
                            const Template = typeof item.type === 'object' ? item.type?.name : item.type
                            Template && (item = h(Template, { ...item.props, ...tp.props, isTemplate: true }, item.children))
                        }
                    })
                    return item;
                })
            } else {
                state.headerComponents = state.headerComponents.map(item => {
                    if (item?.props?.name && item.props.name === template?.props?.preName) {
                        const Template = typeof item.type === 'object' ? item.type?.name : item.type
                        if (Template) {
                            return h(Template, { ...item.props, ...template.props, isTemplate: true }, item.children)
                        }
                    }
                    return item;
                })
            }
        } else {
            Message.warn(getComponentLangData().methodsIncomingParametersIsWrong);
        }
    }
    const addRow = (row, i = 0, cb,editable=false) => {
        const keyRow = assistTool.addUUIDObject(row);
        let newDataSource = [...state.dataSource];
        if (i > state.dataSource.length) {
            newDataSource.push(keyRow);
        } else {
            newDataSource.splice(i, 0, keyRow);
        }
        if ((newDataSource.length > state.pageSize)&&state.pageSize!==0) {
            newDataSource.pop()
        }
        state.dataSource = newDataSource;
        state.totalCount = state.totalCount + 1;
        state.validateResult.unshift({
            success: 0,
            warn: 0,
            fail: 0,
            records: {},
            passed: true
        });
        if(editable){
            state.editModeRows = [].concat(state.editModeRows, keyRow)
        }
        cb && cb()
    };
    const addRows = (rows, i = 0, cb) => {
        let tempDataSource = [...state.dataSource];
        if (i > state.dataSource.length) {
            tempDataSource = tempDataSource.concat(rows);
        } else {
            tempDataSource.splice(i, 0, ...rows);
        }
        state.dataSource = assistTool.addUUID(tempDataSource);
        state.totalCount = state.totalCount + rows.length;
        const defaultValid = {
            success: 0,
            warn: 0,
            fail: 0,
            records: {},
            passed: true
        };
        state.validateResult = [...new Array(rows.length).fill(defaultValid), ...state.validateResult];
        cb && cb()
    };
    const addColumn = (column, sortCode, position) => {
        const uuid = Math.uuid();
        const defaultColumn = {
            title: column.title || getComponentLangData().undefined,
            dataIndex: column.key || uuid,
            key: column.key || uuid,
            sortCode: sortCode || column.sortCode || '99999999',
            render: (text, record, index) => (column.render && column.render(text, record, index)) || index,
        };
        const columnObj = Object.assign({}, column, defaultColumn);
        let columns = state.columns;
        if (position && position !== 'suffix') {
            columns.splice(1, 0, columnObj);
            assistTool.useSortCode(columns);
        } else {
            columns.push(columnObj);
            assistTool.useSortCode(columns);
        }
        state.columns = columns;
    };
    const addColumnButton = (btns, width, position = 'suffix', title = getComponentLangData().operation) => {
        const column = {
            title: title,
            key: Math.uuid(),
            sortCode: Math.uuid(),
            width: width,
            render: (text, record) => {
                return (
                    <div style={{ textAlign: 'center' }}>
                        {btns.map((item, index) =>
                            <EmebedButton style={{ marginRight: '2px' }} key={index}
                                onClick={() => item.onClick(record)}>{item.name}</EmebedButton>
                        )}
                    </div>
                );
            }
        };
        addColumn(column, '', position);
    };
    const removeRows = (rows, callback) => {
        if (Array.isArray(rows)) {
            const tempRows = rows.map(row => row[props.majorKey]);
            setSelectedRows(getSelectedRows().filter(item=> !tempRows.includes(item[props.majorKey])));
            state.dataSource = state.dataSource.filter(item => !tempRows.includes(item[props.majorKey]));
            state.totalCount = state.totalCount - rows.length;
            callback && callback()
        } else {
            setSelectedRows(getSelectedRows().filter(item=> rows[props.majorKey] !== item[props.majorKey]));
            state.dataSource = state.dataSource.filter(item => rows[props.majorKey] !== item[props.majorKey]);
            state.totalCount = state.totalCount - rows.length;
            callback && callback()
        }
    };
    const removeColumn = (column, callback) => {
        if (typeof column === 'string') {
            state.columns = state.columns.filter(item => item.key !== column)
            callback && callback()
        }
        if (column) {
            state.columns = state.columns.filter(item => item.key !== column.key)
            callback && callback()
        }
    };
    const setRowsStoreDelete = (records, flag = true) => {
        if (flag) {
            records.forEach(item => {
                tableThis.selectedRowsStore.delete(item[props.majorKey])
            })
        } else {
            //只传key值数组
            records.forEach(item => {
                tableThis.selectedRowsStore.delete(item)
            })
        }

    };
    const deleteRow = (row,deleteMessage = true) => {
        state.loading = true
        return new Promise((resolve, reject) => {
            if (!row) {
                reject(new Error(getComponentLangData().deleteAnyData));
                return Modal.error({
                    okText: getComponentLangData().confirmInter,
                    title: getComponentLangData().deleteFailed,
                    content: getComponentLangData().deleteAnyData
                });
            }
            return dataForm.deleteDataItem(props.dataFormDataItemDelete, props.dataFormId, row,props.contextPath)
                .then((res) => {
                    setRowsStoreDelete([row]);
                    let currentPageIndex = state.dataSource.length === 1 ? 0 : state.pageIndex;
                    state.pageIndex = currentPageIndex
                    resolve(res);
                    refresh(null, currentPageIndex);
                    deleteMessage&&Message.success(getComponentLangData().deleteSuccess);
                }).catch(e => {
                    Modal.error({
                        okText: getComponentLangData().confirmInter,
                        title: getComponentLangData().deleteFailed,
                        content: e.message
                    });
                    reject(e);
                    state.loading = false
                })
        });
    };
    const deleteRows = (rows,showSuccessTips=true) => {
        state.loading = true
        return new Promise((resolve, reject) => {
            if (!rows || rows.length === 0) {
                reject(new Error(getComponentLangData().deleteAnyData));
                return Modal.error({
                    okText: getComponentLangData().confirm,
                    title: getComponentLangData().deleteFailed,
                    content: getComponentLangData().deleteAnyData
                });
            }
            return dataForm.deleteDataList(props.dataFormDataListDelete, props.dataFormId, rows,props.contextPath)
                .then((res) => {
                    setRowsStoreDelete(rows)
                    let currentPageIndex = state.dataSource.length === 1 ? 0 : state.pageIndex;
                    state.pageIndex = currentPageIndex
                    resolve(res);
                    refresh(null, currentPageIndex);
                    showSuccessTips && Message.success(getComponentLangData().deleteSuccess);
                }).catch(e => {
                    Modal.error({
                        okText: getComponentLangData().confirmInter,
                        title: getComponentLangData().deleteFailed,
                        content: e.message
                    });
                    reject(e);
                    state.loading = false;
                })
        });
    };
    const getColumns = () => {
        return state.columns;
    };

    const setColumns = (columns, cb) => {
        state.columns = columns;
        cb && cb()
    };
    const getSelectedRows = () => {
        return state.selectedRows.map(i=>state.dataSource.find(item=>item[props.majorKey]===i[props.majorKey]))
    }
    const getSelectedRow = () => state.selectedRows[0] ? Object.assign({}, state.selectedRows[0]) : undefined;
    const setSelectedRows = (rows) => {
        if (!Array.isArray(rows) || props.closeSelection || state.dataSource.length === 0) return rows;
        let keyArr = rows || [];
        let rowArr = [];
        if (props.selectionType === 'single') keyArr = keyArr.slice(0, 1);
        keyArr = keyArr.map(item => {
            // const compareData = typeof item === 'object' ? item[props.majorKey] : item;
            // 优化组件，分页多选页面初始化调用了setSelectedRows初始化选中行后如果进行了翻页选择数据，会导致getAllSelectedRows获取的选中行错误
            const compareData = typeof item === 'object' && item[props.majorKey]?  item[props.majorKey]: item;
            const accordItem = state.dataSource.filter(rowItem => rowItem[props.majorKey] === compareData)[0];
            accordItem && rowArr.push(accordItem);
            return accordItem && accordItem[props.majorKey];
        }).filter(k => !!k);
        state.selectedRowKeys = keyArr;
        state.selectedRows = rowArr;
        props.selectionType === 'multiple' && _calcSelectedRowsStore(rowArr, true);
        props.onSelectRow && props.onSelectRow(keyArr, rowArr)
        // console.log('rowArr.length:',rowArr.length)
    };
    const getAllSelectedRows = () => {
        return Array.from(tableThis.selectedRowsStore.values())

    };
    const getSelectedValue = (field) => state.selectedRows[0] ? state.selectedRows[0][field] : undefined;
    const getData = () => Object.assign([], state.dataSource);
    const setData = (data, cb) => {
        state.dataSource = assistTool.addUUID(data)
        cb && cb()
    };
    const getAllData = (searchPageSize) => {
        if (props.demo) {
            return new Promise((resolve) => {
                resolve({ dataList: tableThis.tableData['datalist'][0]['body']['dataList'], totalCount: 20 });
            })
        }
        state.loading = true;
        return dataForm.getDataList(
            props.dataFormDataList,
            props.dataFormId,
            assistTool.serializeParam(props.params || '1=1') || '1=1',
            assistTool.updateSorterParam(state.sorter) || '1=1',
            0,
            searchPageSize || state.totalCount,{},props.contextPath,
        )
            .then((response) => {
                state.loading = false
                const body = response.body;
                return Promise.resolve({ dataList: body.dataList, totalCount: state.totalCount })
               
            })
            .catch(e => {
                Modal.error({
                    okText: getComponentLangData().confirmInter,
                    title: getComponentLangData().obtainListDataFailed,
                    content: e.message
                });
                state.loading = false
                return Promise.reject(e);
            });
    };
    const getDataBody = () => Object.assign({}, state.dataBody);
    const removeData = () => {
        state.dataSource = []
        state.selectedRows = []
        state.selectedRowKeys = []
    }
    const saveData = (rows, flag) => {
        const { dataFormId } = tableThis.dataset;
        // 此处修改是否需要修改请求头
        const result = getDataformPermissions(cache.getCache('permissions'), dataFormId, buttonPermissionType);
        let type = 'post';
        if (result === 4) {
            Modal.error({
                title: '保存失败',
                content: '无权访问'
            });
            return Promise.reject('无权访问');
        } else if (result === 3) {
            type = 'put';
        }
        const tempData = (rows || state.dataSource || []).filter(item => !item.__temp);
        return new Promise((resolve, reject) => {
            if (tempData.length === 0) {
                resolve('保存成功');
                return ;
            }
            state.loading = true
            if (!flag) {
                _validate(dataFormId, tempData, (errors) => {
                    if (!errors) {
                        _save(dataFormId, tempData, resolve, reject, type);
                    } else {
                        state.loading = false;
                        reject(errors);
                    }
                });
            } else {
                _save(dataFormId, tempData, resolve, reject, type);
            }
        });
    };
    const saveWithoutValidate = (rows) => {
        return saveData(rows, true);
    };
    const addValidate = (name, fuc) => {
        tableThis.validates[name] = fuc;
    };
    const getColumnDict = (field) => state.dict[field];
    const setColumnDict = (field, dict) => {
        state.dict = { ...state.dict, [field]: dict }
    }
    const setColumnVisible = (field, bool) => {
        const eles = tableThis.colElements.map(item => {
            if (item.code === field) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        visible: bool,
                    }
                }
            }
            return item;
        });
        updateColumns(eles)
    };
    const setColumnRequired = (field,bool) =>{
        const eles = tableThis.colElements.map(item => {
            if (item.code === field) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        required: bool,
                    }
                }
            }
            return item;
        });
        updateColumns(eles)
    }
    const setColumnTips = (tips, cb) => {
        const eles = tableThis.colElements.map(item => {
            return {
                ...item,
                elementUIHint: {
                    ...item.elementUIHint,
                    tips,
                }
            }
        });
        state.columns = columnsHandler(
            eles, 
            filterTitleChecked, 
            props.dataFormId, 
            titleFilterValue.value, 
            props.hiddenSerial?'N':'Y'
        )
        cb && cb();
    };
    const getPagination = () => {
        return {
            current: state.pageIndex + 1,
            pageIndex: state.pageIndex,
            pageSize: state.pageSize,
            totalCount: state.totalCount,
            closeSelection: state.closeSelection,
        }
    };
    const hiddenRows = (rows, cb) => {
        const tempRows = [].concat(rows).map(row => row[props.majorKey] || row.__key);
        state.dataSource = state.dataSource.map(item => {
            if (tempRows.includes(item[props.majorKey]) || tempRows.includes(item.__key)) {
                item['__hidden'] = true
                return item
            }
            return item;
        })
        cb && cb()
    };
    const showRows = (rows, cb) => {
        const tempRows = [].concat(rows).map(row => row.__key);
        state.dataSource = state.dataSource.map(item => {
            if (tempRows.includes(item.__key)) {
                return ({
                    ...item,
                    __hidden: false
                })
            }
            return item;
        })
        cb && cb()
    };
    const setFilterTemplate = (filterJsx) => state.filterTemplate = filterJsx;
    const setFilterItemTemplate = (field, itemTemplate) => {
        state.filterItemTemplate = { ...state.filterItemTemplate || {}, [field]: itemTemplate }
    };
    const setFilterValue = (term, cb) => {
        state.adSearchTerm = Object.assign({}, state.adSearchTerm, term)
        cb && typeof cb === 'function' && cb(state.adSearchTerm);
    };
    const setFilterFooterVisible = (bool) => state.filterFootVisible = bool;
    const getFilter = () => Object.assign({}, state.adSearchTerm);
    const setFilterExpanded = (bool) => state.openAdSearch = bool;
    const setDataFormId = (dataFormId) => tableThis.dataset.dataFormId = dataFormId;
    const setParams = (params) => tableThis.dataset.params = params;
    const getDictItem = (field, itemCode) => assistTool.getDictItem(state.dict, field, itemCode);
    const getColumnMeta = (field) => tableThis.colElements.filter(ob => ob.code === field);
    const invoke = (methodName, param) => tableThis?.dataset?.dataFormId && dataForm.invokeMethod(props.dataFormInvoke, tableThis?.dataset?.dataFormId, methodName, param,props.contextPath);
    const setFooter = (jsx) => state.footer = typeof jsx === 'function' ? jsx(state.dataBody) : jsx;
    const setTableFooter = (jsx) => state.tableFooter = typeof jsx === 'function' ? jsx(state.dataBody) : jsx;
    const totalFooter = (enableSubTotal, enableTotal) => {//展示小计合计的值
        let result = new Map([...state.subTotal])
        enableSubTotal && enableSubTotal.forEach(item => {
            if (!result.has(item)) {
                result.set(item, 0)
            }
        });
        state.subTotal = result
        let columns = [], colSpan, totalBorder = {}, subTotalBorder = {};
        state.columns.forEach(item => {//表头有children
            if (item.children) {
                columns = [...columns, ...item.children]
            } else {
                columns.push(item)
            }
        });
        state.closeSelection?colSpan=1:colSpan=2;
        if (props.noColumnBorder) {
            totalBorder = { border: 'none' }
            subTotalBorder = { border: 'none', borderTop: !enableTotal && 'none' }
        } else {
            totalBorder = { borderTop: 'none', borderBottom: enableSubTotal ? 'none' : "1px solid rgb(237, 237, 237)" };
            subTotalBorder = { borderBottom: '1px solid rgb(237, 237, 237)', borderTop: !enableTotal && 'none' }
        }

        setTableFooter((bodyData) => {
            const totalSummarizes = bodyData.totalSummarizes || {};
            return <tfoot class="summary-footer">
                <tr>
                    {enableSubTotal && columns.map((item) => {
                        if (item.key === "__i") {
                            return <td style={totalBorder} key={Math.uuid()} colSpan={colSpan} class="header">
                                {getComponentLangData().subtotal}
                            </td>
                        } else if (enableSubTotal.includes(item.key)) {
                            return <td style={totalBorder} key={Math.uuid()}>
                                <Currency isTable value={state.subTotal.get(item.key)} reading />
                            </td>
                        } else {
                            return <td style={totalBorder} key={Math.uuid()} />
                        }
                    })}
                </tr>
                <tr>
                    {enableTotal && columns.map((item) => {
                        if (item.key === "__i") {
                            return <td style={subTotalBorder} key={Math.uuid()} colSpan={colSpan} class="header">
                                {getComponentLangData().combined}
                            </td>
                        } else if (enableTotal.includes(item.key)) {
                            return <td style={subTotalBorder} key={Math.uuid()}>
                                <Currency isTable value={totalSummarizes[item.key]} reading />
                            </td>
                        } else {
                            return <td style={subTotalBorder} key={Math.uuid()} />
                        }
                    })}
                </tr>
            </tfoot>
        });
    }
    const setTotalValueColumns = () => {
        let columns = state.columns, colSpan, columnNames = [];
        columns.forEach(item => {
            if (item.key !== "__i" && item.colSource.summaryExpression === "SUM(${COLUMN})") {
                columnNames.push(item.key)
            }
        });
        state.closeSelection?colSpan=1:colSpan=2;
        setTableFooter((bodyData) => {
            if(!bodyData){
              return null; 
            }
            const summarizes = bodyData.summarizes || {};
            const totalSummarizes = bodyData.totalSummarizes || {};
            return <tfoot class="summary-footer">
                <tr>
                    {props.enableSubTotal && columns.map((item) => {
                        if (item.key === "__i") {
                            return <td style={{ textAlign: 'center', borderTop: 'none', borderBottom: props.enableTotal ? 'none' : "1px solid rgb(237, 237, 237)" }}
                                key={Math.uuid()} colSpan={colSpan} class="header">{getComponentLangData().subtotal}</td>
                        } else if (columnNames.includes(item.key)) {
                            return <td style={{ borderTop: 'none', borderBottom: props.enableTotal ? 'none' : "1px solid rgb(237, 237, 237)" }}
                                key={Math.uuid()}><Currency isTable value={summarizes[item.key]} reading /></td>
                        } else {
                            return <td style={{ borderTop: 'none', borderBottom: props.enableTotal ? 'none' : "1px solid rgb(237, 237, 237)" }}
                                key={Math.uuid()} />
                        }
                    })}
                </tr>
                <tr>
                    {props.enableTotal && columns.map((item) => {
                        if (item.key === "__i") {
                            return <td style={{ textAlign: 'center', borderBottom: '1px solid rgb(237, 237, 237)', borderTop: !props.enableSubTotal && 'none' }}
                                key={Math.uuid()} colSpan={colSpan} class="header">{getComponentLangData().combined}</td>
                        } else if (columnNames.includes(item.key)) {
                            return <td style={{ borderBottom: '1px solid rgb(237, 237, 237)', borderTop: !props.enableSubTotal && 'none' }}
                                key={Math.uuid()}><Currency isTable value={totalSummarizes[item.key]} reading /></td>
                        } else {
                            return <td style={{ borderBottom: '1px solid rgb(237, 237, 237)', borderTop: !props.enableSubTotal && 'none' }}
                                key={Math.uuid()} />
                        }
                    })}
                </tr>
            </tfoot>
        });
    }
    const setTitle = (jsx) => state.title = typeof jsx === 'function' ? jsx(state.dataBody) : jsx;
    const setColFixed = (codes, position = 'left') => {
        let eles =tableThis.colElements;
        if (position !== 'right') {
            codes = [].concat(codes);
            eles = tableThis.colElements.map(item => {
            if (codes.includes(item.code)) {
                return {
                    ...item,
                    fixed:'left'
                }
            }
                return item
            });
          
        } else {
            codes = [].concat(codes);
            eles = tableThis.colElements.map(item => {
            if (codes.includes(item.code)) {
                return {
                    ...item,
                    fixed:'right'
                }
            }
                return item
            });
        }       
         updateColumns(eles)
    };
    //设置列伸缩 或 禁止列伸缩
    const setColumnResizable = (cols, isResizable) => {
        state.columns= state.columns.map(item => {
            if (([].concat(cols)).includes(item.dataIndex)) {
                item.resizable=isResizable;
            }
            return item;
        });
    };
    const setDataRow = (resetData, rowId) => {
        state.dataSource = state.dataSource.map(item => {
            if (rowId === item[props.majorKey]) {
                return {
                    ...item,
                    ...resetData
                };
            }
            return item;
        })
    }
    const setHeadValue = (field, value) => {
        const isContaineColHead = state.columns.filter((el) => el.key === field)
        if (isContaineColHead.length > 0) {
            const temp = state.columns.map((el) => {
                if (el.key === field) {
                    el.title = value
                }
                return el
            })
            state.columns = [...temp]
        } else {
            console.log('列的key值错误或者不存在')
        }
    }
    const setCellData = (row, col, value) => {
        return new Promise((resolve, reject) => {
            try {
                // 更新state.dataSource
                state.dataSource = state.dataSource.map(item => {
                    if (row === item[props.majorKey]) {
                        // 直接修改item的属性，而不是创建一个新的对象
                        // 注意：这里修改了原始数据的引用，如果需要保持原数据不变，应考虑深拷贝
                        item[col] = value;
                        return item;
                    }
                    return item;
                });

                // 操作成功，解析Promise
                resolve(true);
            } catch (error) {
                // 操作失败，拒绝Promise
                reject(`An error occurred: ${error}`);
            }
        });
    };
    const getCellData = (rows, cols) => {
        let filterData, resultCell = [];
        if (Array.isArray(rows)) {
            filterData = state.dataSource.filter(fit => rows.includes(fit[props.majorKey]));
        } else {
            filterData = state.dataSource.filter(fit => fit[props.majorKey] === rows);
        }
        filterData.forEach(each => {
            [].concat(cols).forEach(col => {
                if (Object.keys(each).includes(col)) {
                    resultCell.push(each[col]);
                }
            })
        });
        return resultCell;
    };
    const setMergeColumns = (cols,mergeFrom) => {
        state.columns = state.columns.map(ele => {
            if ([].concat(cols).includes(ele.key)) {
                return {
                    ...ele,
                    render: (value,  row,index) => {
                        return mergeColumns(ele.render, ele.key,mergeFrom)(value, row, index);
                    }
                }
            }
            return ele;
        })
    };
    const mergeCertainColumns = (mcols, unmcols = []) => {
        state.columns = state.columns.map(ele => {
            if (unmcols.includes(ele.key) || ele.key === '__i') {
                return ele;
            }
            return {
                ...ele,
                render: (value, row, index) => {
                    return mergerFunc(ele.render, ele.key)(mcols, value, row, index);
                }
            }
        })
    };
    const getSearchFilters = () => {
        return state.filters;
    }
    const _setFilters = (newFiltes) => {
        state.filters = newFiltes
    }

    const setDisabledRows = (record, isCheck) => {
        //为行不能进行勾选操作需和this.props.getCheckboxProps一起使用
        //record 为不能修改勾选状态行的key，isCheck为选择框是否为选中状态
        tableThis.disabledRows = [].concat(record);
        tableThis.isCheck = isCheck;
    }
    const clearSelectRows = () => {
        state.selectedRowKeys = []
        state.selectedRows = []
        tableThis.selectedRowsStore.clear();
    };
    const getSearchValues = () => {
        return {
            type: tableThis.searchType,
            values: tableThis.searchType === 'ad' ? tableThis.advanceSearchParams : tableThis.quickParam,
        };
    };
    const setColumnStatusTag = (tags, flag) => {
        const eles = tableThis.colElements.map(item => {
            if (tags.includes(item.code)) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        tag: flag
                    }
                }
            }
            return { ...item }
        });
        updateColumns(eles)
    };
    const setColumnAlign = (codes, align = 'left') => {
        codes = [].concat(codes);
        const eles = tableThis.colElements.map(item => {
            if (codes.includes(item.code)) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        forceAlign: align
                    }
                }
            }
            return item
        });
        updateColumns(eles)
    }
    const setColumnWidth = (codes, width) => {
       //兼容列伸缩时设置列宽和页面定制化设置列宽
        const eles = tableThis.colElements.map(item => {
            if (codes.includes(item.code)) {
               if(item.width) delete item.width

                return {
                    ...item,
                    width: width,
                    ellipsis: true,
                    elementUIHint: {
                        ...item.elementUIHint,
                        htmlStyle: JSON.stringify({width:width})
                    }
                }
            }
            //其他列宽，从state.columns中取，避免columnsHandler中设置宽度时，变成auto而导致未设置宽度的列在其他列拖拽后被挤压
            let tempWidth=state.columns.find(it=>it.dataIndex==item.code)?.width;
            return {...item,width:tempWidth}
        });
       	tableThis.colElements = eles;
        state.columns=[];
	    let cols= columnsHandler(
            eles, 
            filterTitleChecked, 
            props.dataFormId, 
            titleFilterValue.value, 
            props.hiddenSerial?'N':'Y'
	     )
         state.columns=[...cols];
    }
    const setNullTableInfo = (value) => {
        if (value) {
            state.emptyText = value
        }
    }
    const exportExcel = (flag, filename, dataList, exportType, multiSheetData,customExportStrategy, exportPageSize) => {
        const tempSize = flag ? state.totalCount : state.pageSize;
        const curFileName = filename || state.code + '-' + new Date().getTime() + '.xlsx';
        exportConfirm(tempSize, curFileName, flag, dataList, exportType, multiSheetData,customExportStrategy, exportPageSize);
    };
    const _loadExport = (flag, filename, tempParams, cb) => {
        const { dataFormId } = tableThis.dataset;
        if (tableThis.searchType === 'quick') {
            tempParams = {
                ...tempParams,
                __quick: tableThis.quickParam,
            };
        } else {
            tempParams = $.extend(state.adSearchTerm, tempParams);
        }
        if (filename) {
            tempParams = {
                ...tempParams,
                filename
            }
        }
        const tempSize = flag ? state.totalCount : state.pageSize;
        const index = flag ? 0 : state.pageIndex;
        loadExport(dataFormId, index, tempSize, tempParams, cb);
    }
    // 可编辑列表api向下兼容DataTable, 在后续版本将移除，建议使用EditTable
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
        state.editModeRows = retEdit;
        state.readonlyModeRows = state.dataSource.filter(fit => retEdit.findIndex(item => item[key] === fit[key]) === -1);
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
        let eles =null;
        if (Array.isArray(codes)) {
            eles = tableThis.colElements.map(item => {
                if (codes.includes(item.code)) {
                    return {
                        ...item,
                        elementUIHint: {
                            ...item.elementUIHint,
                            readonly: false,
                        }
                    }
                }
                return item;
            });
        }else{
            eles = tableThis.colElements.map(item => {
                if (codes==item.code) {
                    return {
                        ...item,
                        elementUIHint: {
                            ...item.elementUIHint,
                            readonly: false,
                        }
                    }
                }
                return item;
            });
        }        
        tableThis.colElements = eles;


        if (!Array.isArray(codes) && !state.editModeColumns.includes(codes)) {
            state.editModeColumns.push(codes);
        }
        if (Array.isArray(codes)) {
            state.editModeColumns =  [...new Set([...state.editModeColumns, ...codes])]
        }
        state.columns = columnsHandler(
            tableThis.colElements, 
            filterTitleChecked, 
            props.dataFormId, 
            titleFilterValue.value, 
            props.hiddenSerial?'N':'Y'
        )
    };
    const setColumnsReadOnly = (codes) => {
        let eles =null;
        if (Array.isArray(codes)) {
            eles = tableThis.colElements.map(item => {
                if (codes.includes(item.code)) {
                    return {
                        ...item,
                        elementUIHint: {
                            ...item.elementUIHint,
                            readonly: true,
                        }
                    }
                }
                return item;
            });
        }else{
            eles = tableThis.colElements.map(item => {
                if (codes==item.code) {
                    return {
                        ...item,
                        elementUIHint: {
                            ...item.elementUIHint,
                            readonly: true,
                        }
                    }
                }
                return item;
            });
        }        
        tableThis.colElements = eles;
        if (!Array.isArray(codes) && state.editModeColumns.includes(codes)) {
            state.editModeColumns = state.editModeColumns.filter(item=>!codes===item);
        }
        if (Array.isArray(codes) && state.editModeColumns.filter(item=>codes.includes(item))) {
            state.editModeColumns = state.editModeColumns.filter(item=>!codes.includes(item));
        }
        state.columns = columnsHandler(
            eles, 
            filterTitleChecked, 
            props.dataFormId, 
            titleFilterValue.value, 
            props.hiddenSerial?'N':'Y'
        )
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
        if (state.cellReadyOnly&&state.cellReadyOnly.size > 0 && state.cellReadyOnly.has(row)) {
            let itemMap = state.cellReadyOnly.get(row);
            if (Array.isArray(col)) {
                state.cellReadyOnly.set(row, [...new Set(itemMap.concat(col))]);
            } else {
                !(itemMap.includes(col)) && state.cellReadyOnly.set(row, itemMap.concat(col))
            }
        } else {
            state.cellReadyOnly.set(row, [].concat(col));
        }
        if (state.cellEdit&&state.cellEdit.size > 0 && state.cellEdit.has(row)) {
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
    //设置列表整行样式
    const setRowStyle = (rowKey,style)=>{
        state.rowStyle[rowKey] = style;
    }  
    //设置列表整行class
    const setRowClass = (rowKey,className)=>{
        state.rowClass[rowKey] = className;
    }
    const setCellStyle = (row,col,style) =>{
        let cellStyle={};
        row = [].concat(row);
        row.map(rowItem=>{
            cellStyle[rowItem[props.majorKey]] = {[col]:style}
        })
        console.log(cellStyle);
        state.cellStyle = cellStyle;
        
    }
    const setCellsStyle = (row,cols,style) =>{
        let cellStyle=state.cellStyle;
        row = [].concat(row);
        row.map(rowItem=>{
            cellStyle[rowItem[props.majorKey]] = cols.map(col=>{return {[col]:style}}).reduce((x1,x2)=>Object.assign(x1,x2))
        })
        state.cellStyle = cellStyle;
    }
    const moveRow = (rowKey,direction='up') =>{
        let dataSource = state.dataSource;
        let index = dataSource.findIndex(i=>i[props.majorKey]==rowKey);
        if(direction==='up'){
            if(index>=1){
                [dataSource[index-1],dataSource[index]]  = [dataSource[index],dataSource[index-1]]
            }
        }else{
            if(index<=dataSource.length){
                [dataSource[index],dataSource[index+1]]  = [dataSource[index+1],dataSource[index]]
            }
        }
        state.dataSource = [...dataSource]
    }
    const setColumnEncryption = (codes,flag) =>{
        codes = [].concat(codes);
        const eles = tableThis.colElements.map(item => {
            if (codes.includes(item.code)) {
                return {
                    ...item,
                    elementUIHint: {
                        ...item.elementUIHint,
                        encryption: flag
                    }
                }
            }
            return { ...item }
        });
        updateColumns(eles)
    }
    const setHeaderTips = (tips) => state.headerTips = tips;
    return {
        api: {
            setColumnTemplate,
            setRequiredColumnTemplate,
            setRowTemplate,
            addTemplate,
            updateTemplate,
            addRow,
            addRows,
            addColumn,
            addColumnButton,
            addButton,
            updateBtn,
            getHeaderTemplate,
            setHeaderTemplate,
            setEmbedButton,
            getBtnGroup,
            setBtnGroupAlign,
            removeRows,
            removeColumn,
            setRowsStoreDelete,
            deleteRow,
            deleteRows,
            getColumns,
            setColumns,
            getSelectedRow,
            setSelectedRows,
            getSelectedRows,
            getAllSelectedRows,
            refresh,
            getData,
            setData,
            getAllData,
            getDataBody,
            removeData,
            saveData,
            saveWithoutValidate,
            addValidate,
            getColumnDict,
            setColumnDict,
            setColumnVisible,
            setColumnRequired,
            setColumnTips,
            getSelectedValue,
            getPagination,
            hiddenRows,
            showRows,
            setFilterTemplate,
            setFilterItemTemplate,
            setFilterValue,
            setFilterFooterVisible,
            getFilter,
            setFilterExpanded,
            setDataFormId,
            setParams,
            getDictItem,
            getColumnMeta,
            invoke,
            setFooter,
            setTableFooter,
            totalFooter,
            setTotalValueColumns,
            setTitle,
            setColFixed,
            setDataRow,
            setHeadValue,
            setCellData,
            getCellData,
            setMergeColumns,
            mergeCertainColumns,
            validate: _validate,
            updateRowsHandler: _updateRowsHandler,
            getSearchFilters,
            setFilters: _setFilters,
            setDisabledRows,
            clearSelectRows,
            getSearchValues,
            setColumnStatusTag,
            setColumnAlign,
            setColumnWidth,
            setNullTableInfo,
            exportExcel,
            loadExport: _loadExport,
            // 可编辑列表api向下兼容DataTable, 在后续版本将移除，建议使用EditTable
            getRowsEditMode,
            setRowsEditMode,
            setRowsReadOnly,
            setColumnsEditMode,
            setColumnsReadOnly,
            setEditMode,
            setCellEdit,
            setCellReadOnly,
            setRowStyle,
            setRowClass,
            setCellStyle,
            setCellsStyle,
            moveRow,
            setColumnEncryption,
            mergeColumns,
            setHeaderTips,
            setColumnResizable,
            validateColumn
        },
        filterTitleChecked,
        setTitleFilterValue,
        // _renderColumns,
        mergeColumns,
        // _calcSelectedRowsStore,
        // setColumnWidth,
        // setColumnVisible,
        // setColFixed
    }
}

export default useTableApi
