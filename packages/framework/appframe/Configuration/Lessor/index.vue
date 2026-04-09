<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>

import LessorInfo from "./LessorInfo.vue";
import LessorAndAccountInfo from './LessorAndAccountInfo.vue';

let _this  = getCurrentInstance().proxy;

const formReady = (volist) => {
    _this.volist = volist;
    
    if(_this.$cache.getUser().accountType=='Administrator'){
    volist.addButton([
        {
            name: '新增',
            type: 'primary',
            icon: 'Icon-Btn-Add-2',
            onClick: add
        },
        {
            name: '修改',
            type: 'warning',
            icon: 'Icon-Btn-Edit',
            onClick: modify
        },
        {
            name: '删除',
            type: 'danger',
            icon: 'Icon-Btn-Delete1',
            onClick: remove
        }
        // {
        //     name: '更新银行账户',
        //     type: 'primary',
        //     icon: 'gy-refresh',
        //     onClick: sync
        // }
    ])
        }
    _this.volist.addButton([
        {
            name: '查看银行账户',
            type: 'primary',
            icon: 'Icon-Btn-Details',
            onClick: view
        },
    ])
}
const modify = () => {
    const row =  _this.volist.getSelectedRow();
    if (!row) {
        _this.$Message.error('请选择一条记录');
        return;
    }

    _this.$openModal(<LessorAndAccountInfo lessorId = {row['lessorId']}/>, {
        defaultButton: true,
        title: '修改出租人',
        onOk: (modal, component, button) => {
            component.save((error,value) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                button.setLoading(false);
            })
        }
    })
}
const add = () => {
    _this.$openModal(<LessorInfo lessorId = {null}/>, {
        defaultButton: true,
        title: '新增出租人',
        onOk: (modal, component, button) => {
            component.save((error,value) => {
                if (!error) {
                    modal.close();
                    _this.volist.refresh();
                }
                button.setLoading(false);
            })
        }
    })
}
const remove = () => {

    const row =  _this.volist.getSelectedRow();
    if (!row) {
        _this.$Message.error('请选择一条记录');
        return;
    }

    _this.$Modal.confirm({
        title: '删除确认',
        content: `您确定删除吗？删除后数据不可恢复！`,
        okText: '确定',
        cancelText: '取消',
        onOk: () => {
            _this.volist.deleteRow(row)
                .then(() => {
                    _this.volist.refresh();
                });
        }
    });
}
const view = () => {

    const row =  _this.volist.getSelectedRow();
    if (!row) {
        _this.$Message.error('请选择一条记录');
        return;
    }

    _this.$openModal(<LessorAndAccountInfo lessorId = {row['lessorId']} readonly = {true}/>, {
        defaultButton: true,
        title: '查看账户信息',
        onOk: (modal, component, button) => {
            modal.close();
        }
    })

}
const sync = () => {
    _this.$Message.info('开发中...');
}


const _render = () => {
    return (
        <DataTable 
            dataFormId = 'configuration-LesssorList'
            formReady = {formReady}
            autoScroll={true}
        />
    )
}

</script>