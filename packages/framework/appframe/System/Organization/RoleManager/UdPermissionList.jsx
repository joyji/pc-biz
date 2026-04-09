import { defineComponent } from "vue"
import { openModal, Modal, TreeTable, CheckBoxItem } from "@amix/components"
import MenuPermissionInfo from "./MenuPermissionInfo";

export default defineComponent({
    inheritAttrs:false,
    props: {
        id:String|undefined,
        roleId:String,
        roleCode:String
    },
    setup(props){
        let voList
        function formReady(voList){
            voList = voList;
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
            const column = {
                title: langData.base.appframe.common.operation,
                key: 'buttonComponent',
                sortCode: '2000',
                render: (text, record, index) => {
                    return (
                        <div>
                            <CheckedRidao
                                params={record.enabled}
                                upCheckedValues={(value) => onChange(record, value)}
                            />
                        </div>
                    )
                }
            };
            voList.addColumn(column);
        }
        function onChange(record, value) {
            record.enabled = value ? 'Y' : 'N';
            const data = voList.getData();
            setParentRowCheckBox(data, record.parentMenu, value);
            setRowCheckBox(data, record.menuId, value, 0);
            voList.setData(data)
        }
        function setParentRowCheckBox(data, parentMenu, value){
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
                        if (item.menuId === parentMenu) {
                            item.enabled = 'N';
                            setParentRowCheckBox(data, item.parentMenu, value);
                        }
                    })
                } else {
                    data.forEach(item => {
                        if (item.menuId === parentMenu) {
                            item.enabled = 'Y';
                            setParentRowCheckBox(data, item.parentMenu, value);
                        }
                    })
                }
            }
        }
        function setRowCheckBox(data, menuId, value){
            let temp = [];
            data.forEach(item => {
                if (item.parentMenu === menuId) {
                    temp.push(item);
                    item.enabled = value ? 'Y' : 'N';
                }
            })
            if (temp.length) {
                temp.forEach(item1 => {
                    setRowCheckBox(data, item1.menuId, value);
                })
            }
        }
        // 启用所有菜单
        function enableAllMenu(){
            onChangeAllData("Y")
            const dataS1 = voList.getData();
            Modal.confirm({
                title: "该用户启用所有请求",
                content: "你确定该用户所有请求启用操作吗？",
                onOk: () => {
                    const dataS1 = voList.getData();
                    voList.saveData(dataS1).then(() => {
                        tableRefresh();
                    });
                },
                onCancel() {
                    return;
                },
            });
        };
        // 禁用所有菜单
        function forbiddenAllMenu(){
            onChangeAllData("N")
            const dataS1 = voList.getData();
            Modal.confirm({
                title: "该用户禁用所有请求",
                content: "你确定该用户所有请求禁用操作吗？",
                onOk: () => {
                    voList.deleteRows(dataS1);
                },
                onCancel() {
                    return;
                },
            });
        };
        function onChangeAllData(value){
            const dataS = voList.getData();
            dataS.forEach(record => onChange(record, value));
        }
        //保存数据
        function save(){
            const record = voList.getData();
            voList.saveData(record).then(() => tableRefresh())
        }
        function tableRefresh(){
            voList.refresh()
        };
        function openMenuInfo(){
            openMenuInfoModal(null, langData.base.appframe.system.addMenu);
        };
        function editMenuInfo(){
            const selectedRows = voList.getSelectedRows();
            const menuId = voList.getSelectedRows()[0].id;
            const enabled = selectedRows[0].enabled;
            openMenuInfoModal(enabled, menuId, "编辑菜单权限");
        }
        function openMenuInfoModal(enabled, id, title){
            openModal(<MenuPermissionInfo />, {
                title: title,
                defaultButton: true,
                id: id,
                enabled: enabled,
                roleId:props.roleId,
                roleCode:props.roleCode,
                onOk: (a, b) => {
                    b.menuInfoSave((errors, values) => {
                        if (!errors) {
                            a.close();
                        }
                    });
                },
                refresh: tableRefresh
            });
        };
        return () => (
            <TreeTable
                pageSize={0}
                dataFormId="system-UdPermissionList"
                keyAttribute="menuId"
                parentAttribute="parentMenu"
                toggleAttribute="name"
                params={{ id: props.id, roleCode: props.roleCode, type: 'Ud' }}
                formReady={formReady}
                showPagination={false}
                majorKey="menuId"
            />
        )
    }
})

const CheckedRidao = defineComponent({
    inheritAttrs:false,
    props:{
        params:String,
        indeterminate:[String, Boolean],
        upCheckedValues:Function
    },
    setup(props){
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