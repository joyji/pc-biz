import { defineComponent, ref } from "vue"
import { DataTable, CheckBoxItem, Tooltip, openModal, rest, Modal, Icon } from '@amix/components'
import ButtonConfig from './ButtonConfig';

const extraOptions = [
    { label: '自定义1', value: 'a' },
    { label: '自定义2', value: 'b' },
    { label: '自定义3', value: 'e' },
    { label: '自定义4', value: 'f' },
    { label: '自定义5', value: 'g' },
    { label: '自定义6', value: 'h' },
    { label: '自定义7', value: 'i' },
    { label: '自定义8', value: 'j' },
    { label: '自定义9', value: 'k' },
    { label: '自定义10', value: 'l' },
    { label: '自定义11', value: 'm' },
    { label: '自定义12', value: 'n' },
    { label: '自定义13', value: 'o' },
    { label: '自定义14', value: 'p' },
    { label: '自定义15', value: 'q' },
    { label: '自定义16', value: 's' },
    { label: '自定义17', value: 't' },
    { label: '自定义18', value: 'v' },
    { label: '自定义19', value: 'w' },
    { label: '自定义20', value: 'x' },
    { label: '自定义21', value: 'y' },
    { label: '自定义22', value: 'z' },
]

export default defineComponent({
    name: 'DataFormPermissionList',
    inheritAttrs: false,
    props: {
        id: String,
        roleId: String,
        roleCode: String,
        toggleAttributeCell: {
            type: Boolean,
            default: true
        }
    },
    setup(props) {
        const { id, roleId, roleCode } = props
        const keyMap = new Map()
        const recordCurrwMap = new Map()
        let originData = []
        let tableList = ref({})
        let index = 0

        const getCurrw = (value) => {
            let temp = value === '' ? [] : value.split(',');
            let list = ['c', 'r', 'u', 'd'];
            list.forEach(item => {
                if (!temp.includes(item)) {
                    temp.push(item);
                }
            })
            return temp.join(',');
        }
        const handleRefactorData = (data) => {
            keyMap.clear();
            data.forEach(item => {
                if (item?.parentMenu) {
                    item.currw = getCurrw(item.rw);
                }
                item.__key = item.__key || Math.uuid()
            })
            originData = data;
            let newData = data.filter(item => !item?.parentMenu)
            return newData.length ? newData : data;
        }
        /*
        判断下级数据是否全选
        */
        const isAllSelected = (record) => {
            let data = tableList.value.getData();
            let temp = [];
            let children = [];
            data.forEach(item => {
                if (item.parentMenu === record.dataformId && item.enabled === 'Y') {
                    temp.push(item);
                }
                if (item.parentMenu === record.dataformId) {
                    children.push(item);
                }
            });
            return temp.length !== 0 && temp.length < children.length;
        }
        const onChange = (record, value) => {
            record.enabled = value ? 'Y' : 'N';
            if (value) {
                if (record.parentMenu === undefined) {
                    record.rw = '*';
                } else if (!record.rw) {
                    record.rw = record.currw;
                }
            } else {
                record.rw = '';
            }
            const data = tableList.value.getData();
            if (record.parentMenu) {
                setParentRowCheckBox(data, record.parentMenu, value);
            } else {
                setRowCheckBox(data, record.dataformId, value, 0);
            }
            tableList.value.setData(data)
        }
        const onCheckboxChange = (record, value, optionv) => {
            let list = record.rw ? record.rw.split(',') : [];
            if (value) {
                list.push(optionv);
            } else {
                let buttonsMapping = record.buttonsMapping && JSON.parse(record.buttonsMapping) || {};
                if (optionv in buttonsMapping) {
                    delete buttonsMapping[optionv]
                    record.buttonsMapping = JSON.stringify(buttonsMapping)
                }
                list.splice(list.indexOf(optionv), 1);
            }
            record.rw = list.join(',');
            if (list.length === 0) {
                onChange(record, false)
            } else if (list.length === 1 && (record.enabled === 'N' || record.enabled === '')) {
                onChange(record, true)
            } else {
                tableList.value.setDataRow(record, record.dataformId)
            }
        }
        const addExtrarw = (record) => {
            if (record.rw.length && (record.enabled === 'N' || record.enabled === '')) {
                record.enabled = 'Y';
            }
            tableList.value.setDataRow(record, record.dataformId);
            recordCurrwMap.set(record.dataformId, record.currw);
        }
        const reSortIndex = () => {
            tableList.value.setColumnTemplate('__i', (text, record, cIndex) => {
                if (record.__hidden === true) {
                    index += 1;
                }
                if (cIndex - index < 0) {
                    index = 0;
                }
                return cIndex - index + 1;
            })
        }
        const _cellClick = (e, key, index) => {
            let dom = e.currentTarget.children[0];
            props.toggleAttributeCell && _iconClick(false, key, index, dom)
        }
        const _iconClick = (e, key, index, dom) => {
            e && e.stopPropagation();
            let rows = originData.filter(item => item.parentMenu === key);
            let target = e ? e.currentTarget : dom;

            if (!keyMap.get(key)) { // 展开
                if (keyMap.has(key)) { // 已经存在过key
                    tableList.value.showRows(rows, reSortIndex)
                } else {
                    tableList.value.addRows(rows, index, reSortIndex)
                }
                keyMap.set(key, rows.length)
                target && (target.style.transform = 'rotate(90deg)')
            } else { // 折叠
                tableList.value.hiddenRows(rows, reSortIndex)
                keyMap.set(key, 0)
                target && (target.style.transform = 'rotate(0)')
            }
        }
        const _columnHandle = () => {
            const column = {
                title: '操作',
                key: 'buttonComponent',
                sortCode: '2000',
                render: (text, record, index) => {
                    return (
                        <div>
                            <CheckedRidao
                                params={record.enabled}
                                indeterminate={isAllSelected(record)}
                                upCheckedValues={(value) => onChange(record, value)}
                            />
                        </div>
                    )
                }
            };
            const column1 = {
                title: '按钮权限类型',
                key: 'buttonComponent1',
                sortCode: '2100',
                width: 1000,
                render: (text, record, index) => {
                    return (
                        <div>
                            {record.parentMenu ? <CheckedBox
                                params={record.rw}
                                recordCurrwMap={recordCurrwMap}
                                upCheckedValues={(value, optionv) => onCheckboxChange(record, value, optionv)}
                                addExtrarw={() => addExtrarw(record)}
                                record={record}
                            /> : null}
                        </div>
                    )
                }
            };
            tableList.value.addColumn(column);
            tableList.value.addColumn(column1);
            tableList.value.setColumnTemplate('name', (text, record, i) => {
                if (record.parentMenu) return text;
                return <span onClick={(e) => _cellClick(e, record['dataformId'], i + 1)} style={{ display: 'block' }}>
                    <Icon type='Icon-Tree-Fold' onClick={(e) => _iconClick(e, record['dataformId'], i + 1, null)} />
                    {text}
                </span>
            })
        }
        const onChangeAllData = (value) => {
            const dataS = tableList.value.getData();
            dataS.forEach(record => onChange(record, value));
        }
        const tableRefresh = () => {
            tableList.value.refresh();
            keyMap.clear();
            _columnHandle();
        }
        const enableAllMenu = () => {
            Modal.confirm({
                title: "该用户启用所有模板",
                content: "你确定该用户所有模板启用操作吗？",
                onOk: () => {
                    onChangeAllData("Y");
                    const dataS1 = tableList.value.getData();
                    tableList.value.saveData(dataS1).then(() => {
                        tableRefresh();
                    });
                },
                onCancel() {
                    return;
                },
            });
        }
        const forbiddenAllMenu = () => {
            Modal.confirm({
                title: "该用户禁用所有模板",
                content: "你确定该用户所有模板禁用操作吗？",
                onOk: () => {
                    onChangeAllData("N");
                    const dataS1 = tableList.value.getData();
                    tableList.value.deleteRows(dataS1);
                },
                onCancel() {
                    return;
                },
            });
        }
        const save = () => {
            const record = tableList.value.getData();
            let arr = [];
            let recordKeys = record.map(item => item.dataformId);
            originData.forEach(item => {
                if (!recordKeys.includes(item.dataformId)) {
                    arr.push(item)
                }
            })
            arr = [...record, ...arr].sort((a, b) => a.dataformId - b.dataformId);
            tableList.value.saveData(arr).then(() => {
                message.success('保存成功')
                tableRefresh();
            });
        }
        function formReady(voList) {
            tableList.value = voList;
            voList.addButton([
                // 全部启用
                {
                    selectBind: false,
                    name: "全部启用",
                    onClick: enableAllMenu
                },
                // 全部禁用
                {
                    selectBind: false,
                    name: "全部禁用",
                    onClick: forbiddenAllMenu
                }, {
                    name: '保存',
                    selectBind: false,
                    onClick: save
                }
            ]);
            _columnHandle()
        }
        function setParentRowCheckBox(data, parentMenu, value) {
            let temp = [];
            data.forEach(item => {
                if (item.parentMenu === parentMenu) {
                    temp.push(item);
                }
            })
            if (temp.length) {
                let numY = 0;
                temp.forEach(item => {
                    if (item.enabled === 'Y') {
                        numY++;
                    }
                })
                if (numY === 0) {
                    data.forEach(item => {
                        if (item.dataformId === parentMenu) {
                            item.enabled = 'N';
                            item.rw = '';
                            setParentRowCheckBox(data, item.parentMenu, value);
                        }
                    })
                } else {
                    data.forEach(item => {
                        if (item.dataformId === parentMenu) {
                            item.enabled = 'Y';
                            item.rw = '*';
                            setParentRowCheckBox(data, item.parentMenu, value);
                        }
                    })
                }
            }
        }
        function setRowCheckBox(data, dataformId, value) {
            data.forEach(item => {
                if (item.parentMenu === dataformId) {
                    item.enabled = value ? 'Y' : 'N';
                    if (value) {
                        if (!item.rw) {
                            item.rw = item.currw;
                        }
                    } else {
                        item.rw = '';
                    }
                }
            })
        }
        return () => (
            <DataTable
                pageSize={0}
                dataFormId="system-DataFormPermissionList"
                params={{ id: id, roleId: roleId, roleCode: roleCode, type: 'DataForm' }}
                formReady={formReady}
                showPagination={false}
                majorKey="dataformId"
                refactorData={handleRefactorData}
            />
        )
    }
})

const CheckedRidao = defineComponent({
    name: 'CheckedRidao',
    inheritAttrs: false,
    props: {
        params: String,
        indeterminate: [String, Boolean],
        upCheckedValues: Function
    },
    setup(props) {
        return () => (
            <div>
                <CheckBoxItem
                    value={props.params === 'Y'}
                    indeterminate={props.indeterminate}
                    onChange={props.upCheckedValues}
                >
                    启用
                </CheckBoxItem>
            </div>
        )
    }
})

const CheckedBox = defineComponent({
    inheritAttrs: false,
    props: {
        params: String,
        record: Object,
        recordCurrwMap: Map,
        addExtrarw: Function,
        upCheckedValues: Function
    },
    components: {
        ButtonConfig
    },
    setup(props) {
        const defaultOptions = [
            { label: '新增', value: 'c' },
            { label: '查看', value: 'r' },
            { label: '修改', value: 'u' },
            { label: '删除', value: 'd' },
        ]
        const defaultOptionsV = defaultOptions.map(item => item.value)
        const _options_ = getOptions()
        const options = ref(_options_)

        function getOptions() {
            let curOptions = [];
            curOptions = curOptions.concat(defaultOptions);
            return getList(curOptions);
        }
        function getList(arr) {
            let current = props.recordCurrwMap.has(props.record.dataformId) ? props.recordCurrwMap.get(props.record.dataformId) : props.record.currw;
            let temp = current.split(',').sort((a, b) => a - b);
            let buttonsMapping = props.record?.buttonsMapping && JSON.parse(props.record?.buttonsMapping) || {};
            if (Reflect.ownKeys(buttonsMapping).length) {
                Object.entries(buttonsMapping).forEach(([_value, _label]) => {
                    arr.push({ label: _label, value: _value })
                })
            } else {
                temp.forEach(item => {
                    if (!defaultOptionsV.includes(item)) {
                        let extraItem = extraOptions.find(opt => opt.value === item) || {};
                        extraItem?.label && arr.push({ label: extraItem.label, value: item })
                    }
                })
            }
            return arr
        }
        function onChange(value, optionv) {
            props.upCheckedValues(value, optionv);
        }
        function handleAdd() {
            openModal(<ButtonConfig extraOptions={extraOptions} record={props.record} getList={getList} />, {
                defaultButton: true,
                width: '560px',
                minWidth: '560px',
                title: '按钮名称配置',
                onOk: (modal, component, btn) => {
                    let buttonsMapping = props.record.buttonsMapping && JSON.parse(props.record.buttonsMapping) || {};
                    let opts = Object.keys(buttonsMapping).filter(item => !defaultOptionsV.includes(item));
                    let flag = opts.some(item => [...component.deleteArr].includes(item));
                    let func = () => {
                        let data = component.getDataSource();
                        let obj = {};
                        data.forEach(item => {
                            obj[item.buttonCode] = item.buttonName
                        })
                        props.record.buttonsMapping = JSON.stringify(obj);
                        props.addExtrarw(props.record);
                        options.value = [...getOptions()]
                        props.record.dataformId && rest.post(`/auth/buttonPermit/saveButtonsMapping/${props.record.dataformId}`, data);
                        modal.close();
                    }
                    flag ? Modal.confirm({
                        title: '删除确认',
                        content: '已删除按钮可能关联其他角色权限模板，是否确认删除?',
                        onOk: () => {
                            func()
                        },
                        onCancel: () => {
                            btn.setLoading(false)
                        }
                    }) : func()
                }
            })
        }
        return () => {
            let values = props.params.split(',');
            return (
                <div>
                    {
                        options.value.map(item => {
                            if (defaultOptionsV.includes(item.value)) {
                                return (
                                    <Tooltip key={item.label} title={`权限代码为${item.value}`}>
                                        <CheckBoxItem
                                            value={values.includes(item.value)}
                                            onChange={(value) => onChange(value, item.value)}
                                        >
                                            {item.label}
                                        </CheckBoxItem>
                                    </Tooltip>
                                )
                            }
                            return (
                                <Tooltip title={`权限代码为${item.value}`} key={item.label}>
                                    <CheckBoxItem
                                        value={values.includes(item.value)}
                                        onChange={(value) => onChange(value, item.value)}>
                                        <span>{item.label}</span>
                                    </CheckBoxItem>
                                </Tooltip>
                            )
                        })
                    }
                    <Icon type='Icon-Btn-Add-2' onClick={handleAdd} />
                </div>
            )
        }
    }
})
