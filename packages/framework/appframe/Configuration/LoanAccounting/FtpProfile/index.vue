<template>
    <component :is="_render"/>
</template>
<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";

import FtpDetailInfo from './FtpDetailInfo';

let _this  = getCurrentInstance().proxy;

const formReady = (table) => {
    _this.table = table;
    if(_this.$cache.getUser().accountType=='Administrator'){
        table.addButton([
        {
            name: '新增',
            type: 'primary',
            onClick: add
        },
        {
            name: '修改',
            type: 'primary',
            onClick: modify
        },
        {
            name: '删除',
            type: 'primary',
            onClick: remove
        },
        {
            name: '导出Excel',
            type: 'primary',
            onClick: exportExcel
        },
    ])
    }
   

    _this.table.setColumnTemplate('ftpType', (text, record,index) => {
        return (
            <a onClick={openFtpTypeList}>{text}</a>
        )
    })
}

const openFtpTypeList = () => {
    _this.$flexTabs.open('FTP类型配置', 'Configuration/LoanAccounting/FtpCatalogProfile')
}

const add = () => {

    _this.$openModal(<FtpDetailInfo />, {
        defaultButton: true,
        title: 'FTP配置',
        onOk: (modal, compnent, btn) => {
            compnent.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.table.refresh();
                }
                btn.setLoading(false);
            });
        }
    })

    
}
const modify = () => {

    const row = _this.table.getSelectedRow();
    if (!row ) {
        _this.$Message.error("请选择一条记录");
        return;
    }

    _this.$openModal(<FtpDetailInfo ftpId = {row['ftpId']}/>, {
        defaultButton: true,
        title: 'FTP配置',
        onOk: (modal, compnent, btn) => {
            compnent.save((error, res) => {
                if (!error) {
                    modal.close();
                    _this.table.refresh();
                }
                btn.setLoading(false);
            });
        }
    })
}
const remove = () => {

    const row = _this.table.getSelectedRow();
    if (!row ) {
        _this.$Message.error("请选择一条记录");
        return;
    }

    _this.$Modal.confirm({
        title: '删除确认',
        content: '您确定删除吗？删除后数据不可恢复！',
        onOk: () => {
            _this.table.deleteRow(row)
            .then(() => {
                _this.table.refresh();
            });
        }
  });

    
}

const exportExcel = () => {
    _this.table.exportExcel(true, 'FTP配置');
}

const _render = () => {
    return (
        <DataTable 
            dataFormId = 'configuration-FtpConfigList'
            formReady = {formReady}
            autoScroll={true}
        />
    )
}

</script>