<template>
    <component :is="_renderMenuPermissionList"/>
</template>
<script lang="jsx" setup>

import {TreeTable,CheckBoxItem,Modal} from "@amix/components"

let _this  = getCurrentInstance().proxy
const props = defineProps({
  roleId: String,
  roleCode: String
})

const setParentRowCheckBox = (data, parentMenu, value) => {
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
        } else if (numY === temp.length){
            data.forEach(item => {
                if (item.menuId === parentMenu) {
                    item.enabled = 'Y';
                    setParentRowCheckBox(data, item.parentMenu, value);
                }
            })
        }else {
            data.forEach(item => {
                if (item.menuId === parentMenu) {
                    item.enabled = 'N';
                    setParentRowCheckBox(data, item.parentMenu, value);
                }
            })
        }
    }
}
const setRowCheckBox = (data, menuId, value) => {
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
const onChange = (record, value) => {
    record.enabled = value ? 'Y' : 'N';
    const data = _this.voList.getData();
    setParentRowCheckBox(data, record.parentMenu, value);
    setRowCheckBox(data, record.menuId, value, 0);
    _this.voList.setData(data)
}
const onChangeAllData = (value) => {
    const dataS = voList.getData();
    dataS.forEach(record => onChange(record, value));
}
const tableRefresh = () => _this.voList.refresh();
const enableAllMenu = () => {
    Modal.confirm({
        title: "该用户启用所有菜单",
        content: "你确定该用户所有菜单启用操作吗？",
        onOk: () => {
            onChangeAllData("Y");
            const dataS1 = _this.voList.getData();
            _this.voList.saveData(dataS1).then((result) => {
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
        title: "该用户禁用所有菜单",
        content: "你确定该用户所有菜单禁用操作吗？",
        onOk: () => {
            onChangeAllData("N");
            const dataS1 = _this.voList.getData();
            _this.voList.deleteRows(dataS1);
        },
        onCancel() {
            return;
        },
    });
}
const save = () => {
    const record = _this.voList.getData();
    _this.voList.saveData(record).then((result) => {
        tableRefresh();
    });
}
/*
判断下级数据是否全选
    */
const isAllSelected = (record) => {
    let data = _this.voList.getData();
    let temp = [];
    let children = [];
    data.forEach(item => {
        if (item.parentMenu === record.menuId && item.enabled === 'Y') {
            temp.push(item);
        }
        if (item.parentMenu === record.menuId) {
            children.push(item);
        }
    });
    return temp.length !== 0 && temp.length < children.length;
}
const CheckedRidao = ({params,indeterminate,upCheckedValues}) => {
    return (
        <div>
            <CheckBoxItem value={params === 'Y'} indeterminate={indeterminate} onChange={(value) => upCheckedValues(value)}>启用</CheckBoxItem>
        </div>
    )
}
const formReady = (voList) => {
    _this.voList = voList;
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
        title: langData.base.appframe.common.operation || 'buttonComponent???',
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
    voList.addColumn(column);
}
const _renderMenuPermissionList = () => {
    return (
        <TreeTable
            pageSize={0}
            dataFormId="system-MenuPermissionList"
            keyAttribute="menuId"
            parentAttribute="parentMenu"
            toggleAttribute="name"
            params={{ id: props.id, roleId: props.roleId, roleCode: props.roleCode, type: 'Menu' }}
            formReady={formReady}
            showPagination={false}
            majorKey="menuId"
        />
    )
}
</script>